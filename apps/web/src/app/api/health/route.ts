import { NextResponse } from "next/server";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { buildRealityReport } from "@/lib/runtime/reality-report";

/** Salud agregada (sin ocultar fallos): HTTP 503 si `ok` es false. */
export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "health", 90))) {
    return NextResponse.json({ ok: false, error: "rate_limit", errors: ["rate_limit"] }, { status: 429 });
  }
  const report = await buildRealityReport();
  return NextResponse.json(report, { status: report.ok ? 200 : 503 });
}
