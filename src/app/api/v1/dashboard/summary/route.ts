import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const [totalScans, completedScans, totalTargets, findings] = await Promise.all([
    prisma.scan.count({ where: { userId: auth.user.id } }),
    prisma.scan.count({ where: { userId: auth.user.id, status: "COMPLETED" } }),
    prisma.apiTarget.count({ where: { userId: auth.user.id } }),
    prisma.finding.findMany({
      where: { scan: { userId: auth.user.id } },
      select: { severity: true, status: true },
    }),
  ]);

  const criticalFindings = findings.filter((f) => f.severity === "CRITICAL").length;
  const openFindings = findings.filter((f) => f.status === "OPEN").length;

  const scores = await prisma.scan.findMany({
    where: { userId: auth.user.id, riskScore: { not: null } },
    select: { riskScore: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const avgScore = scores.length
    ? Math.round(scores.reduce((sum, s) => sum + (s.riskScore ?? 0), 0) / scores.length)
    : 100;

  return NextResponse.json({
    success: true,
    data: {
      totalScans,
      completedScans,
      totalTargets,
      vulnerabilitiesDetected: findings.length,
      openFindings,
      criticalFindings,
      securityScore: avgScore,
    },
  });
}
