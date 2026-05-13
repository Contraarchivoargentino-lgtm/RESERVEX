import { NextResponse } from "next/server";
import { MOCK_POOLS } from "@/lib/mock-data";
import { readIndexedState } from "@/lib/indexer-store";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "pools", 120))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const indexed = await readIndexedState();
  if (indexed?.pools?.length) {
    return NextResponse.json({
      source: "indexer",
      indexedAt: indexed.indexedAt,
      confirmedSafeBlock: indexed.confirmedSafeBlock,
      indexerConfig: indexed.indexerConfig,
      pools: indexed.pools,
      metrics: indexed.metrics,
    });
  }
  if (!allowMockData()) {
    return NextResponse.json({ error: "indexer_required", message: "Configurá DATABASE_URL + indexer o archivo indexers/data" }, { status: 503 });
  }
  return NextResponse.json({ pools: MOCK_POOLS });
}
