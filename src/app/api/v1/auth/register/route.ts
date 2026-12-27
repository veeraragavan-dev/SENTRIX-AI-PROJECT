import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { registerSchema } from "@/lib/validation/schemas";
import { hashPassword, createSession, attachSessionCookie } from "@/lib/auth/session";
import { generateSecureToken, hashToken } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/security/audit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: { code: "RATE_LIMITED", message: "Too many registration attempts. Please try again shortly." } },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: { code: "INVALID_JSON", message: "Invalid JSON body." } },
      { status: 400 }
    );
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid registration input.", details: parsed.error.flatten() } },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { success: false, error: { code: "EMAIL_EXISTS", message: "An account with this email already exists." } },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash,
      role: "USER",
      status: "ACTIVE",
      subscription: { create: { plan: "FREE", status: "ACTIVE" } },
    },
    select: { id: true, name: true, email: true, role: true, status: true },
  });

  const rawVerifyToken = generateSecureToken(32);
  await prisma.emailVerificationToken.create({
    data: {
      userId: user.id,
      token: hashToken(rawVerifyToken),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  await recordAuditLog({
    userId: user.id,
    action: "USER_REGISTERED",
    resourceType: "USER",
    resourceId: user.id,
    ipAddress: ip,
  });

  const session = await createSession({
    userId: user.id,
    userAgent: req.headers.get("user-agent"),
    ipAddress: ip,
  });

  const res = NextResponse.json(
    {
      success: true,
      data: { user, verificationRequired: true },
    },
    { status: 201 }
  );
  attachSessionCookie(res, session.token, session.expires);
  return res;
}
