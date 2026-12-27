import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { generatePdfReport, generateCsvReport } from "@/lib/reports/generator";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const report = await prisma.report.findFirst({
    where: { id, userId: auth.user.id },
    include: {
      scan: {
        include: {
          target: true,
          findings: true,
          modules: true,
        },
      },
    },
  });

  if (!report) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Report not found." } },
      { status: 404 }
    );
  }

  if (report.format === "PDF") {
    const pdfBytes = await generatePdfReport(report.scanId);
    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${report.fileName}"`,
      },
    });
  }

  if (report.format === "CSV") {
    const csv = generateCsvReport(report.scan.findings);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${report.fileName}"`,
      },
    });
  }

  return new NextResponse(JSON.stringify(report.scan, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${report.fileName}"`,
    },
  });
}
