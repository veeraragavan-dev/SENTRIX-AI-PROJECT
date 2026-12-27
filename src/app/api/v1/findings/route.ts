import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import type { Severity, FindingStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const severity = searchParams.get("severity") as Severity | null;
  const status = searchParams.get("status") as FindingStatus | null;
  const q = searchParams.get("q")?.trim();

  const findings = await prisma.finding.findMany({
    where: {
      scan: { userId: auth.user.id },
      ...(severity ? { severity } : {}),
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { endpoint: { contains: q, mode: "insensitive" } },
              { vulnerabilityType: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      target: { select: { id: true, name: true, baseUrl: true } },
      aiAnalyses: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: findings });
}
