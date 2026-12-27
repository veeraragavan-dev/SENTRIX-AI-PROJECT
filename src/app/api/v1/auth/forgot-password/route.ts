import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { forgotPasswordSchema } from "@/lib/validation/schemas";
import { generateSecureToken, hashToken } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rl = checkRateLimit(`forgot:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: { code: "RATE_LIMITED", message: "Too many requests." } },
      { status: 429 }
    );
  }

  const parsed = forgotPasswordSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Valid email is required." } },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (user) {
    const rawToken = generateSecureToken(32);
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token: hashToken(rawToken),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DEV] Password reset link for ${user.email}: /reset-password?token=${rawToken}`);
    }
  }

  // Always return generic success to prevent account enumeration
  return NextResponse.json({
    success: true,
    data: { message: "If an account exists for that email, a password reset link has been sent." },
  });
}
