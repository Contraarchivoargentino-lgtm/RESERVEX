import { NextResponse } from "next/server";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { buildEconomicsSnapshot } from "@/lib/economics/build-economics-snapshot";
import type { LiquidityCampaign } from "@/lib/economics/policy-incentives";
import sampleCampaigns from "@/lib/economics/sample-campaigns.json";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "economics-snapshot", 60))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const campaigns = sampleCampaigns as LiquidityCampaign[];
  const snap = await buildEconomicsSnapshot(campaigns);
  return NextResponse.json({
    ...snap,
    dataQuality: {
      indexer: snap.indexer.present ? "real" : "absent",
      poolProfitability: snap.indexer.present ? "modeled_from_indexer" : "empty",
      apiMetrics: "demo_lite",
      arbitrageTable: "policy_plus_onchain_example",
    },
  });
}
