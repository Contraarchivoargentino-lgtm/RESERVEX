import { NextResponse } from "next/server";
import { ADMIN_COOKIE, revokeAdminSession } from "@/lib/admin-session-verify";
import { appendAuditLog } from "@/lib/audit-log-store";
import { cookies } from "next/headers";

export async function POST() {
  const c = cookies().get(ADMIN_COOKIE);
  await revokeAdminSession(c?.value);
  appendAuditLog({ action: "admin_logout", detail: "", at: new Date().toISOString() });
  const out = NextResponse.json({ ok: true });
  out.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return out;
}
