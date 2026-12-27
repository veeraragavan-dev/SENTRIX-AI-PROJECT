import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { createReportSchema } from "@/lib/validation/schemas";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const reports = await prisma.report.findMany({
    where: { userId: auth.user.id },
    include: { scan: { include: { target: { select: { name: true, baseUrl: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: reports });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const parsed = createReportSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid report request." } },
      { status: 400 }
    );
  }

  const scan = await prisma.scan.findFirst({
    where: { id: parsed.data.scanId, userId: auth.user.id },
  });
  if (!scan) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Scan not found." } },
      { status: 404 }
    );
  }

  const ext = parsed.data.format.toLowerCase();
  const report = await prisma.report.create({
    data: {
      scanId: scan.id,
      userId: auth.user.id,
      format: parsed.data.format,
      fileName: `sentrix-report-${scan.id.slice(0, 8)}.${ext}`,
    },
  });

  return NextResponse.json({ success: true, data: report }, { status: 201 });
}
