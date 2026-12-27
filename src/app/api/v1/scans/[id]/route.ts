import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const scan = await prisma.scan.findFirst({
    where: { id, userId: auth.user.id },
    include: {
      target: true,
      modules: true,
      findings: { include: { aiAnalyses: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!scan) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Scan not found." } },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: scan });
}
