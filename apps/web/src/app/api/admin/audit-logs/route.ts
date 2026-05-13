import { NextResponse } from "next/server";
import { readAuditLogs } from "@/lib/audit-log-store";
import { isAdminRequest } from "@/lib/admin-session";

export async function GET(req: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const limit = Math.min(500, Math.max(1, Number(searchParams.get("limit")) || 100));
  return NextResponse.json({ logs: readAuditLogs(limit) });
}
