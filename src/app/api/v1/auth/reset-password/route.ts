import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { resetPasswordSchema } from "@/lib/validation/schemas";
import { hashPassword } from "@/lib/auth/session";
import { hashToken } from "@/lib/security/crypto";

export async function POST(req: NextRequest) {
  const parsed = resetPasswordSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid reset request.", details: parsed.error.flatten() } },
      { status: 400 }
    );
  }

  const hashed = hashToken(parsed.data.token);
  const record = await prisma.passwordResetToken.findUnique({ where: { token: hashed } });

  if (!record || record.used || record.expiresAt < new Date()) {
    return NextResponse.json(
      { success: false, error: { code: "INVALID_TOKEN", message: "Reset token is invalid or expired." } },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { used: true } }),
    prisma.session.deleteMany({ where: { userId: record.userId } }),
  ]);

  return NextResponse.json({ success: true, data: { reset: true } });
}
