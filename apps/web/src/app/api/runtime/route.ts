import { NextResponse } from "next/server";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { buildRealityReport } from "@/lib/runtime/reality-report";

/** Diagnóstico explícito de entorno + RPC + deployment. */
export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "runtime", 90))) {
    return NextResponse.json({ ok: false, errors: ["rate_limit"] }, { status: 429 });
  }
  const report = await buildRealityReport();
  return NextResponse.json(report, { status: report.ok ? 200 : 503 });
}
