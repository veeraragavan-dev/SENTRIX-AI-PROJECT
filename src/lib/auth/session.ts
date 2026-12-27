import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { generateSecureToken, hashToken } from "@/lib/security/crypto";
import type { Role, UserStatus } from "@prisma/client";

export const SESSION_COOKIE_NAME = "sentrix_session";
const DEFAULT_MAX_AGE_DAYS = Number(process.env.SESSION_MAX_AGE_DAYS || "7");

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  emailVerified: Date | null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(params: {
  userId: string;
  rememberMe?: boolean;
  userAgent?: string | null;
  ipAddress?: string | null;
}): Promise<{ token: string; expires: Date }> {
  const rawToken = generateSecureToken(32);
  const hashedToken = hashToken(rawToken);
  const days = params.rememberMe ? 30 : DEFAULT_MAX_AGE_DAYS;
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      sessionToken: hashedToken,
      userId: params.userId,
      expires,
      userAgent: params.userAgent ?? null,
      ipAddress: params.ipAddress ?? null,
    },
  });

  return { token: rawToken, expires };
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  expires: Date
): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const hashedToken = hashToken(rawToken);
    const session = await prisma.session.findUnique({
      where: { sessionToken: hashedToken },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            status: true,
            emailVerified: true,
          },
        },
      },
    });

    if (!session) return null;
    if (session.expires < new Date()) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }

    if (session.user.status === "SUSPENDED") return null;

    return session.user;
  } catch {
    return null;
  }
}

export async function destroyCurrentSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return;
    const hashedToken = hashToken(rawToken);
    await prisma.session.deleteMany({ where: { sessionToken: hashedToken } });
  } catch {
    // ignore cleanup failures
  }
}

export async function requireApiUser(): Promise<
  | { user: SessionUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireApiAdmin(): Promise<
  | { user: SessionUser; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth;
  if (auth.user.role !== "ADMIN") {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Administrator access required." } },
        { status: 403 }
      ),
    };
  }
  return { user: auth.user };
}
