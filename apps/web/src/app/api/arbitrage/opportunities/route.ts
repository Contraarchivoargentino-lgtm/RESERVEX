import { NextResponse } from "next/server";
import { findStablecoinArbitrage, findArbitrageFromIndexedPools } from "@/lib/engines/arbitrage-engine";
import { readIndexedState } from "@/lib/indexer-store";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { requireApiScopes } from "@/lib/api-enforce";
import { poolsUsableForRouting } from "@/lib/routing-from-indexed";

export async function GET(req: Request) {
  const gate = await requireApiScopes(req, ["read:arb"]);
  if (gate) return gate;
  if (!(await rateLimitForRequest(req, "arb", 120))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const indexed = await readIndexedState();
  const pools = indexed ? poolsUsableForRouting(indexed.pools as Record<string, unknown>[]) : [];

  if (pools.length >= 2) {
    const opportunities = findArbitrageFromIndexedPools(pools);
    return NextResponse.json({
      source: "indexer+engine",
      generatedAt: new Date().toISOString(),
      dataScope: "internal_pools_only",
      disclaimer:
        "MVP lite: spreads calculados sobre reservas del indexer. No son promesas de ganancia; revisá gas, slippage y ReserveXArbitrageExecutor antes de firmar.",
      latestBlock: indexed?.latestBlock,
      confirmedSafeBlock: indexed?.confirmedSafeBlock,
      swapsIndexed: indexed?.metrics?.swaps,
      opportunities,
    });
  }

  if (!allowMockData()) {
    return NextResponse.json(
      { error: "indexer_required", message: "Se necesitan ≥2 pools con reservas en el indexer.", generatedAt: new Date().toISOString() },
      { status: 503 },
    );
  }

  return NextResponse.json({
    source: indexed ? "indexer+mock-fallback" : "mock-engine",
    generatedAt: new Date().toISOString(),
    dataScope: "mock_or_degraded",
    disclaimer:
      "Modo mock o fallback: no usar como señal de trading. Con indexer real y ≥2 pools obtenés datos desde cadena indexada.",
    latestBlock: indexed?.latestBlock,
    swapsIndexed: indexed?.metrics?.swaps,
    opportunities: findStablecoinArbitrage(),
  });
}
