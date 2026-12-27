import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const findings = await prisma.finding.groupBy({
    by: ["severity"],
    where: { scan: { userId: auth.user.id } },
    _count: { severity: true },
  });

  const map: Record<string, number> = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 };
  for (const row of findings) {
    map[row.severity] = row._count.severity;
  }

  return NextResponse.json({
    success: true,
    data: Object.entries(map).map(([name, value]) => ({ name, value })),
  });
}
