import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { analyzeFindingWithAi } from "@/lib/ai/analyzer";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const finding = await prisma.finding.findFirst({
    where: { id, scan: { userId: auth.user.id } },
  });
  if (!finding) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Finding not found." } },
      { status: 404 }
    );
  }

  const result = await analyzeFindingWithAi({
    title: finding.title,
    vulnerabilityType: finding.vulnerabilityType,
    severity: finding.severity,
    endpoint: finding.endpoint,
    evidence: finding.evidence,
    description: finding.description,
    remediation: finding.remediation,
    owaspCategory: finding.owaspCategory,
  });

  const saved = await prisma.aiAnalysis.create({
    data: {
      findingId: finding.id,
      provider: result.provider,
      model: result.model,
      explanation: result.analysis.explanation,
      rootCause: result.analysis.rootCause,
      businessImpact: result.analysis.businessImpact,
      remediation: result.analysis.remediation,
      codeExample: result.analysis.codeExample,
      priority: result.analysis.priority,
    },
  });

  return NextResponse.json({ success: true, data: saved }, { status: 201 });
}
