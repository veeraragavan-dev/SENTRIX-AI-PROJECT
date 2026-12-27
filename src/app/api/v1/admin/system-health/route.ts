import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiAdmin } from "@/lib/auth/session";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  let dbStatus = "HEALTHY";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = "DEGRADED";
  }

  return NextResponse.json({
    success: true,
    data: {
      database: dbStatus,
      aiProvider: process.env.AI_PROVIDER || "groq",
      aiConfigured: Boolean(process.env.AI_API_KEY),
      scannerLocalTargetsAllowed: process.env.SCANNER_ALLOW_LOCAL_TARGETS === "true",
      timestamp: new Date().toISOString(),
    },
  });
}
