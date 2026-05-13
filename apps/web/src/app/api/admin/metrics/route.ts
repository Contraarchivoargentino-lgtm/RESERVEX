import { NextResponse } from "next/server";
import { getAdminMetricsSnapshot } from "@/lib/admin-metrics";
import { isAdminRequest } from "@/lib/admin-session";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  return NextResponse.json(getAdminMetricsSnapshot());
}
