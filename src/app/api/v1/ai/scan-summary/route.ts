import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { aiScanSummarySchema } from "@/lib/validation/schemas";
import { generateScanExecutiveSummary } from "@/lib/ai/analyzer";

export async function POST(req: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const parsed = aiScanSummarySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid scan ID." } },
      { status: 400 }
    );
  }

  const scan = await prisma.scan.findFirst({
    where: { id: parsed.data.scanId, userId: auth.user.id },
    include: { target: true, findings: true },
  });
  if (!scan) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Scan not found." } },
      { status: 404 }
    );
  }

  const result = await generateScanExecutiveSummary({
    targetName: scan.target.name,
    baseUrl: scan.target.baseUrl,
    riskScore: scan.riskScore,
    findings: scan.findings,
  });

  return NextResponse.json({ success: true, data: result });
}
