import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import { aiExplainSchema } from "@/lib/validation/schemas";
import { analyzeFindingWithAi } from "@/lib/ai/analyzer";

export async function POST(req: NextRequest) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;

  const parsed = aiExplainSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid finding ID." } },
      { status: 400 }
    );
  }

  const finding = await prisma.finding.findFirst({
    where: { id: parsed.data.findingId, scan: { userId: auth.user.id } },
  });
  if (!finding) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Finding not found." } },
      { status: 404 }
    );
  }

  const result = await analyzeFindingWithAi(finding);
  return NextResponse.json({ success: true, data: result });
}
