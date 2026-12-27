import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validation/schemas";
import { verifyPassword, createSession, attachSessionCookie } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/security/audit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: { code: "RATE_LIMITED", message: "Too many login attempts. Please wait a minute." } },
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Enter a valid email and password." } },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  const genericError = NextResponse.json(
    { success: false, error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } },
    { status: 401 }
  );

  if (!user || user.status === "SUSPENDED") {
    return genericError;
  }

  const valid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!valid) {
    return genericError;
  }

  const session = await createSession({
    userId: user.id,
    rememberMe: parsed.data.rememberMe,
    userAgent: req.headers.get("user-agent"),
    ipAddress: ip,
  });

  await recordAuditLog({
    userId: user.id,
    action: "USER_LOGIN",
    resourceType: "SESSION",
    ipAddress: ip,
  });

  const res = NextResponse.json({
    success: true,
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
      },
    },
  });
  attachSessionCookie(res, session.token, session.expires);
  return res;
}
