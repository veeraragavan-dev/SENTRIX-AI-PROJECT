import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { createTargetSchema } from "@/lib/validation/schemas";
import { validateSafeTargetUrl } from "@/lib/security/ssrf";
import { generateSecureToken } from "@/lib/security/crypto";
import { recordAuditLog } from "@/lib/security/audit";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const targets = await prisma.apiTarget.findMany({
    where: { userId: auth.user.id },
    include: {
      _count: { select: { endpoints: true, scans: true, findings: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: targets });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const parsed = createTargetSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid target input.", details: parsed.error.flatten() } },
      { status: 400 }
    );
  }

  const ssrf = await validateSafeTargetUrl(parsed.data.baseUrl, { skipDns: true });
  if (!ssrf.valid || !ssrf.normalizedUrl) {
    return NextResponse.json(
      { success: false, error: { code: "UNSAFE_TARGET", message: ssrf.reason ?? "Target URL rejected by security policy." } },
      { status: 400 }
    );
  }

  const target = await prisma.apiTarget.create({
    data: {
      userId: auth.user.id,
      name: parsed.data.name,
      baseUrl: ssrf.normalizedUrl,
      description: parsed.data.description,
      verificationMethod: parsed.data.verificationMethod ?? "HTTP_WELL_KNOWN",
      verificationToken: `sentrix-verify=${generateSecureToken(16)}`,
      authorizationStatus: "PENDING",
    },
  });

  await recordAuditLog({
    userId: auth.user.id,
    action: "TARGET_CREATED",
    resourceType: "API_TARGET",
    resourceId: target.id,
  });

  return NextResponse.json({ success: true, data: target }, { status: 201 });
}
