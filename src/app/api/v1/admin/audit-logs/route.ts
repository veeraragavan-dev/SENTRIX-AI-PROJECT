import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiAdmin } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ success: true, data: logs });
}
