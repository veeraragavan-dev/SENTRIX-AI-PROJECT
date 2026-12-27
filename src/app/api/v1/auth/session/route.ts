import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ success: true, data: { authenticated: false, user: null } });
  }
  return NextResponse.json({ success: true, data: { authenticated: true, user } });
}
