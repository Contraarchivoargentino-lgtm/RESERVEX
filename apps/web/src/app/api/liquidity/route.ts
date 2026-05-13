import { NextResponse } from "next/server";
import { MOCK_POOLS } from "@/lib/mock-data";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { readIndexedState } from "@/lib/indexer-store";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "liq", 120))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  if (allowMockData()) {
    return NextResponse.json({
      source: "mock",
      positions: MOCK_POOLS.map((p) => ({
        poolId: p.id,
        share: "0.0125",
        token0: p.token0.symbol,
        token1: p.token1.symbol,
      })),
    });
  }

  const indexed = await readIndexedState();
  if (!indexed?.liquidityEvents?.length) {
    return NextResponse.json({ error: "indexer_required", message: "Sin eventos de liquidez indexados." }, { status: 503 });
  }
  const recent = indexed.liquidityEvents.slice(-100);
  return NextResponse.json({
    source: "indexer",
    indexedAt: indexed.indexedAt,
    events: recent,
  });
}
