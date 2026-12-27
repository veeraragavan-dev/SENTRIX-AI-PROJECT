import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { generatePdfReport, generateCsvReport, getRiskLevelFromScore } from "@/lib/reports/generator";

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
          findings: { orderBy: { createdAt: "desc" } },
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
        "Cache-Control": "no-store",
      },
    });
  }

  if (report.format === "CSV") {
    const csv = generateCsvReport(report.scan.findings);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${report.fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const jsonPayload = {
    reportId: report.id,
    generatedAt: report.createdAt,
    platform: "SENTRIX AI",
    scan: {
      id: report.scan.id,
      status: report.scan.status,
      scanProfile: report.scan.scanProfile,
      startedAt: report.scan.startedAt,
      completedAt: report.scan.completedAt,
      riskScore: report.scan.riskScore,
      riskLevel: getRiskLevelFromScore(report.scan.riskScore),
      summary: report.scan.summary,
    },
    target: {
      id: report.scan.target.id,
      name: report.scan.target.name,
      baseUrl: report.scan.target.baseUrl,
    },
    severityDistribution: {
      CRITICAL: report.scan.findings.filter((f) => f.severity === "CRITICAL").length,
      HIGH: report.scan.findings.filter((f) => f.severity === "HIGH").length,
      MEDIUM: report.scan.findings.filter((f) => f.severity === "MEDIUM").length,
      LOW: report.scan.findings.filter((f) => f.severity === "LOW").length,
      INFO: report.scan.findings.filter((f) => f.severity === "INFO").length,
    },
    findings: report.scan.findings,
    modules: report.scan.modules,
  };

  return new NextResponse(JSON.stringify(jsonPayload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${report.fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
