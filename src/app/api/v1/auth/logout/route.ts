import { NextResponse } from "next/server";
import { destroyCurrentSession, clearSessionCookie } from "@/lib/auth/session";

export async function POST() {
  await destroyCurrentSession();
  const res = NextResponse.json({ success: true, data: { loggedOut: true } });
  clearSessionCookie(res);
  return res;
}
