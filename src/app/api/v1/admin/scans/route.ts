import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiAdmin } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const scans = await prisma.scan.findMany({
    include: {
      user: { select: { id: true, name: true, email: true } },
      target: { select: { id: true, name: true, baseUrl: true } },
      _count: { select: { findings: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ success: true, data: scans });
}
