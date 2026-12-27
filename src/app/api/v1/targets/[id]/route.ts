import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { updateTargetSchema } from "@/lib/validation/schemas";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const target = await prisma.apiTarget.findFirst({
    where: { id, userId: auth.user.id },
    include: {
      endpoints: { orderBy: { path: "asc" } },
      scans: { orderBy: { createdAt: "desc" }, take: 10 },
      _count: { select: { findings: true, scans: true, endpoints: true } },
    },
  });

  if (!target) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "API target not found." } },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: target });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const existing = await prisma.apiTarget.findFirst({ where: { id, userId: auth.user.id } });
  if (!existing) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "API target not found." } },
      { status: 404 }
    );
  }

  const parsed = updateTargetSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid update payload." } },
      { status: 400 }
    );
  }

  const updated = await prisma.apiTarget.update({
    where: { id },
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      verificationMethod: parsed.data.verificationMethod,
    },
  });

  return NextResponse.json({ success: true, data: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const existing = await prisma.apiTarget.findFirst({ where: { id, userId: auth.user.id } });
  if (!existing) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "API target not found." } },
      { status: 404 }
    );
  }

  await prisma.apiTarget.delete({ where: { id } });
  return NextResponse.json({ success: true, data: { deleted: true } });
}
