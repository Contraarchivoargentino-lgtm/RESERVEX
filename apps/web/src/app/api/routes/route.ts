import { NextResponse } from "next/server";
import { getMultiHopRoutes } from "@/lib/engines/router-engine";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { readIndexedState } from "@/lib/indexer-store";
import { poolsUsableForRouting, getMultiHopRoutesFromPools } from "@/lib/routing-from-indexed";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "routes", 60))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const { searchParams } = new URL(req.url);
  const fromToken = searchParams.get("fromToken") ?? "mUSDC";
  const toToken = searchParams.get("toToken") ?? "mUSDT";

  if (allowMockData()) {
    const routes = getMultiHopRoutes(fromToken, toToken);
    return NextResponse.json({ fromToken, toToken, routes, source: "mock" });
  }

  const indexed = await readIndexedState();
  const pools = indexed ? poolsUsableForRouting(indexed.pools as Record<string, unknown>[]) : [];
  if (!pools.length) {
    return NextResponse.json({ error: "indexer_required", message: "Sin pools indexadas no hay rutas off-chain." }, { status: 503 });
  }
  const routes = getMultiHopRoutesFromPools(pools, fromToken, toToken);
  return NextResponse.json({ fromToken, toToken, routes, source: "indexer" });
}
