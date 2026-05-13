import { NextResponse } from "next/server";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { buildPoolHealthReport } from "@/lib/pool-health/pool-health-server";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "pool-health", 90))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }

  try {
    const report = await buildPoolHealthReport();
    return NextResponse.json({
      source: "mixed",
      ...report,
    });
  } catch (e) {
    return NextResponse.json(
      { error: "pool_health_failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 },
    );
  }
}
