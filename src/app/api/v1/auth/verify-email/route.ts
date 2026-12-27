import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { verifyEmailSchema } from "@/lib/validation/schemas";
import { hashToken } from "@/lib/security/crypto";

export async function POST(req: NextRequest) {
  const parsed = verifyEmailSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid verification token." } },
      { status: 400 }
    );
  }

  const hashed = hashToken(parsed.data.token);
  const record = await prisma.emailVerificationToken.findUnique({ where: { token: hashed } });

  if (!record || record.expiresAt < new Date()) {
    return NextResponse.json(
      { success: false, error: { code: "INVALID_TOKEN", message: "Verification token is invalid or expired." } },
      { status: 400 }
    );
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { emailVerified: new Date(), status: "ACTIVE" },
    }),
    prisma.emailVerificationToken.delete({ where: { id: record.id } }),
  ]);

  return NextResponse.json({ success: true, data: { verified: true } });
}
