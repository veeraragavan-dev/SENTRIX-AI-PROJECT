import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { updateFindingStatusSchema } from "@/lib/validation/schemas";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const existing = await prisma.finding.findFirst({
    where: { id, scan: { userId: auth.user.id } },
  });
  if (!existing) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Finding not found." } },
      { status: 404 }
    );
  }

  const parsed = updateFindingStatusSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid status." } },
      { status: 400 }
    );
  }

  const updated = await prisma.finding.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ success: true, data: updated });
}
