import { NextResponse } from "next/server";
import { issueAdminSessionValue } from "@/lib/admin-session-issue";
import { ADMIN_COOKIE, getAdminPassword } from "@/lib/admin-session";
import { appendAuditLog } from "@/lib/audit-log-store";

export async function POST(req: Request) {
  let body: { password?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON inválido" }, { status: 400 });
  }
  const password = body.password?.trim() ?? "";
  if (!password || password !== getAdminPassword()) {
    return NextResponse.json({ ok: false, error: "Credenciales inválidas" }, { status: 401 });
  }

  const maxAge = 60 * 60 * 24 * 7;
  let token: string;
  try {
    token = await issueAdminSessionValue(maxAge);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "session_error";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }

  const out = NextResponse.json({ ok: true as const });
  appendAuditLog({ action: "admin_login", detail: "success", at: new Date().toISOString() });
  out.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
  return out;
}
