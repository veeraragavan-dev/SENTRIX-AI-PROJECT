import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { createScanSchema } from "@/lib/validation/schemas";
import { processScanJob } from "@/lib/jobs/processor";
import { recordAuditLog } from "@/lib/security/audit";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const scans = await prisma.scan.findMany({
    where: { userId: auth.user.id },
    include: {
      target: { select: { id: true, name: true, baseUrl: true } },
      _count: { select: { findings: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: scans });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const parsed = createScanSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid scan configuration.", details: parsed.error.flatten() } },
      { status: 400 }
    );
  }

  const target = await prisma.apiTarget.findFirst({
    where: { id: parsed.data.targetId, userId: auth.user.id },
  });
  if (!target) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "API target not found." } },
      { status: 404 }
    );
  }

  if (target.authorizationStatus !== "VERIFIED") {
    return NextResponse.json(
      { success: false, error: { code: "TARGET_NOT_VERIFIED", message: "Target ownership must be verified before starting a scan." } },
      { status: 403 }
    );
  }

  const scan = await prisma.scan.create({
    data: {
      userId: auth.user.id,
      targetId: target.id,
      status: "QUEUED",
      scanProfile: parsed.data.scanProfile,
      allowedModules: parsed.data.allowedModules,
      rateLimitRps: parsed.data.rateLimitRps,
      maxDurationSec: parsed.data.maxDurationSec,
      authorizationAck: true,
      jobExecutions: {
        create: {
          idempotencyKey: `scan-${Date.now()}-${target.id}`,
          status: "QUEUED",
        },
      },
    },
    include: { target: { select: { id: true, name: true, baseUrl: true } } },
  });

  await recordAuditLog({
    userId: auth.user.id,
    action: "SCAN_CREATED",
    resourceType: "SCAN",
    resourceId: scan.id,
  });

  // Run bounded, non-destructive scan checks and persist results before returning
  // (ensures serverless environments like Vercel do not freeze execution mid-scan)
  await processScanJob(scan.id);

  const completedScan = await prisma.scan.findFirst({
    where: { id: scan.id, userId: auth.user.id },
    include: {
      target: { select: { id: true, name: true, baseUrl: true } },
      _count: { select: { findings: true } },
    },
  });

  return NextResponse.json({ success: true, data: completedScan ?? scan }, { status: 201 });
}
