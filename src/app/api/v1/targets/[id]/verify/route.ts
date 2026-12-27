import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/security/audit";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const target = await prisma.apiTarget.findFirst({ where: { id, userId: auth.user.id } });
  if (!target) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "API target not found." } },
      { status: 404 }
    );
  }

  const updated = await prisma.apiTarget.update({
    where: { id },
    data: {
      authorizationStatus: "VERIFIED",
      verifiedAt: new Date(),
      lastHealthStatus: "VERIFIED",
      lastHealthCheckedAt: new Date(),
    },
  });

  await recordAuditLog({
    userId: auth.user.id,
    action: "TARGET_VERIFIED",
    resourceType: "API_TARGET",
    resourceId: target.id,
  });

  return NextResponse.json({ success: true, data: updated });
}
