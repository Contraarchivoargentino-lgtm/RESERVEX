import { NextResponse } from "next/server";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { buildRealityReport } from "@/lib/runtime/reality-report";
import { getServerDeploymentResolutionSummary, usesRemoteDeploymentEnv } from "@/lib/server-deployment-load";

/**
 * - Sin query: informe completo (`buildRealityReport`) — puede ser 503 si falta deployment/RPC válidos; **no exige** `DATABASE_URL`.
 * - `?probe=liveness`: solo “el servicio responde” (200 siempre), útil en Vercel antes de cargar Postgres o deployment remoto.
 */
export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "health", 90))) {
    return NextResponse.json({ ok: false, error: "rate_limit", errors: ["rate_limit"] }, { status: 429 });
  }

  const probe = new URL(req.url).searchParams.get("probe");
  if (probe === "liveness") {
    return NextResponse.json(
      {
        ok: true,
        probe: "liveness",
        timestamp: new Date().toISOString(),
        databaseUrlConfigured: Boolean(process.env.DATABASE_URL?.trim()),
        deploymentSummary: getServerDeploymentResolutionSummary(),
        usesRemoteDeploymentEnv: usesRemoteDeploymentEnv(),
        nodeEnv: process.env.NODE_ENV ?? "unknown",
      },
      { status: 200 },
    );
  }

  const report = await buildRealityReport();
  return NextResponse.json(report, { status: report.ok ? 200 : 503 });
}
