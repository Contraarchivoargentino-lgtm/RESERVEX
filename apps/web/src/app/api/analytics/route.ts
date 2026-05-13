import { NextResponse } from "next/server";
import { getAdminMetricsSnapshot } from "@/lib/admin-metrics";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { MOCK_POOLS } from "@/lib/mock-data";
import { allowMockData, getRuntimeEnvironment } from "@/lib/data-source";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "analytics", 120))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const m = getAdminMetricsSnapshot();
  const env = getRuntimeEnvironment();
  const includeDemo = env === "local" && allowMockData();
  const poolSummary = includeDemo ? MOCK_POOLS.map((p) => ({ id: p.id, tvlUsd: p.tvlUsd, volume24hUsd: p.volume24hUsd })) : [];

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    environment: env,
    tvlDisplay: m.tvl,
    volume24hDisplay: m.vol24h,
    protocolFeesDisplay: m.protocolFees,
    poolsActive: m.poolsActive,
    poolsPaused: m.poolsPaused,
    arbitragesExecuted: m.arbExecuted,
    apiRequests24h: m.apiRequests24h,
    swaps24hMock: includeDemo ? 3124 : null,
    pools: poolSummary,
    activityFeed: [] as { txHash: string; type: string; ts: string }[],
    activitySource: "unavailable" as const,
    dataSources: {
      headlineMetrics: includeDemo ? "modeled" : "admin_snapshot",
      poolRows: includeDemo ? "mock" : "none",
      activity: "unavailable",
    },
  });
}
