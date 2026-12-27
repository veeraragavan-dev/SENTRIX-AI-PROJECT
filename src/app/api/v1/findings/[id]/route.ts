import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const finding = await prisma.finding.findFirst({
    where: { id, scan: { userId: auth.user.id } },
    include: {
      target: true,
      scan: { select: { id: true, createdAt: true, scanProfile: true, status: true } },
      aiAnalyses: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!finding) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Finding not found." } },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: finding });
}
