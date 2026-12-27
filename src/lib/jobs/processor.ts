import { prisma } from "@/lib/db/prisma";
import { runSafeApiScan } from "@/lib/scanning/engine";
import { calculateSecurityScore } from "@/lib/utils";
import type { Prisma, Severity } from "@prisma/client";

export async function processScanJob(scanId: string): Promise<void> {
  const scan = await prisma.scan.findUnique({
    where: { id: scanId },
    include: { target: true },
  });
  if (!scan || scan.status === "CANCELLED") return;

  await prisma.scan.update({
    where: { id: scanId },
    data: { status: "RUNNING", startedAt: new Date(), progress: 5 },
  });

  try {
    const output = await runSafeApiScan({
      baseUrl: scan.target.baseUrl,
      allowedModules: scan.allowedModules.length
        ? scan.allowedModules
        : ["tls_config", "security_headers", "cors_config", "info_disclosure", "rate_limit", "http_methods"],
      rateLimitRps: scan.rateLimitRps,
      maxDurationSec: scan.maxDurationSec,
      onProgress: async (progress, currentModule) => {
        const latest = await prisma.scan.findUnique({ where: { id: scanId }, select: { status: true } });
        if (latest?.status === "CANCELLED") {
          throw new Error("SCAN_CANCELLED");
        }
        await prisma.scan.update({
          where: { id: scanId },
          data: { progress, currentModule },
        });
      },
    });

    const actionableFindings = output.results.filter((r) => r.status === "FAIL" || r.status === "WARN");

    for (const f of actionableFindings) {
      await prisma.finding.create({
        data: {
          scanId: scan.id,
          targetId: scan.targetId,
          title: f.checkName,
          vulnerabilityType: f.moduleName,
          owaspCategory: f.owaspCategory,
          severity: f.severity as Severity,
          confidence: f.confidence,
          endpoint: f.endpoint,
          description: f.description,
          evidence: f.evidence,
          impact: f.impact,
          remediation: f.remediation,
        },
      });
    }

    for (const m of output.testedModules) {
      await prisma.scanModule.create({
        data: {
          scanId: scan.id,
          moduleName: m,
          status: "COMPLETED",
          tested: true,
          completedAt: new Date(),
          resultSummary: "Executed safe non-destructive checks.",
        },
      });
    }

    for (const m of output.untestedModules) {
      await prisma.scanModule.create({
        data: {
          scanId: scan.id,
          moduleName: m,
          status: "COMPLETED",
          tested: false,
          completedAt: new Date(),
          resultSummary: "NOT_TESTED — scope credentials or OpenAPI spec not configured.",
        },
      });
    }

    const score = calculateSecurityScore({
      critical: actionableFindings.filter((f) => f.severity === "CRITICAL").length,
      high: actionableFindings.filter((f) => f.severity === "HIGH").length,
      medium: actionableFindings.filter((f) => f.severity === "MEDIUM").length,
      low: actionableFindings.filter((f) => f.severity === "LOW").length,
    });

    await prisma.scan.update({
      where: { id: scanId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        progress: 100,
        currentModule: null,
        riskScore: score,
        logs: output.logs as unknown as Prisma.InputJsonValue,
        summary: `Completed with ${actionableFindings.length} finding(s). ${output.testedModules.length} module(s) tested, ${output.untestedModules.length} marked NOT_TESTED.`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scan execution error";
    if (message === "SCAN_CANCELLED") {
      await prisma.scan.update({
        where: { id: scanId },
        data: { status: "CANCELLED", completedAt: new Date() },
      });
      return;
    }
    await prisma.scan.update({
      where: { id: scanId },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        errorMessage: message,
      },
    });
  }
}
