import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { requireApiUser } from "@/lib/auth/session";
import type { Prisma } from "@prisma/client";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiUser();
  if (auth.errorResponse) return auth.errorResponse;
  const { id } = await params;

  const target = await prisma.apiTarget.findFirst({ where: { id, userId: auth.user.id } });
  if (!target) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "API target not found." } },
      { status: 404 }
    );
  }

  const body = (await req.json().catch(() => null)) as { spec?: Record<string, unknown> } | null;
  const spec = body?.spec;
  if (!spec || typeof spec !== "object" || !("paths" in spec)) {
    return NextResponse.json(
      { success: false, error: { code: "INVALID_SPEC", message: "Provide a valid OpenAPI JSON object containing a 'paths' field." } },
      { status: 400 }
    );
  }

  const paths = (spec.paths ?? {}) as Record<string, Record<string, { summary?: string; description?: string; security?: unknown[] }>>;
  let imported = 0;

  for (const [pathKey, methodsObj] of Object.entries(paths)) {
    if (!methodsObj || typeof methodsObj !== "object") continue;
    for (const [methodKey, op] of Object.entries(methodsObj)) {
      const method = methodKey.toUpperCase();
      if (!["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"].includes(method)) continue;

      await prisma.apiEndpoint.upsert({
        where: { targetId_path_method: { targetId: target.id, path: pathKey, method } },
        update: {
          description: op?.summary ?? op?.description ?? null,
          authenticationRequired: Array.isArray(op?.security) ? op.security.length > 0 : true,
        },
        create: {
          targetId: target.id,
          path: pathKey,
          method,
          description: op?.summary ?? op?.description ?? null,
          authenticationRequired: Array.isArray(op?.security) ? op.security.length > 0 : true,
        },
      });
      imported += 1;
    }
  }

  await prisma.apiTarget.update({
    where: { id },
    data: { openApiSpec: spec as Prisma.InputJsonValue },
  });

  return NextResponse.json({ success: true, data: { importedEndpoints: imported } });
}
