import { NextResponse } from "next/server";
import { parseUnits } from "viem";
import { quoteRoute, buildSwapTransaction } from "@/lib/engines/router-engine";
import { touchApiKey, readApiKeyFromRequest } from "@/app/api/_lib/api-keys";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { readIndexedState } from "@/lib/indexer-store";
import { poolsUsableForRouting, quoteRouteFromPools } from "@/lib/routing-from-indexed";
import { getReserveXTokenDecimals } from "@/lib/reservex-deployment";
import { addressesForSymbolPath } from "@/lib/symbol-token-path";
import { getServerPublicClient, serverContractAddresses } from "@/lib/server-chain";
import { quoteWithRouterWhenPossible } from "@/lib/onchain-read";
import type { ReserveXDeploymentSnapshot } from "@/lib/active-deployment";
import { readServerDeploymentSnapshot } from "@/lib/server-read-deployment";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "quote", 60))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const { searchParams } = new URL(req.url);
  const fromToken = searchParams.get("fromToken") ?? "mUSDC";
  const toToken = searchParams.get("toToken") ?? "mUSDT";
  const amount = searchParams.get("amount") ?? "10000";
  const slippageBps = Number(searchParams.get("slippageBps") ?? 20);
  await touchApiKey(readApiKeyFromRequest(req));

  if (allowMockData()) {
    const atomic = (BigInt(amount) * 1_000_000n).toString();
    const q = quoteRoute(fromToken, toToken, atomic, slippageBps);
    if (!q) return NextResponse.json({ error: "no_route" }, { status: 404 });
    return NextResponse.json({
      source: "mock-engine",
      route: q.path,
      expectedOut: q.expectedOut,
      priceImpactBps: q.priceImpactBps,
      poolFeeBps: q.poolFeeBps,
      protocolFeeBps: q.protocolFeeBps,
      minimumReceived: q.minimumReceived,
      txData: buildSwapTransaction(q),
    });
  }

  let dep: ReserveXDeploymentSnapshot;
  try {
    dep = await readServerDeploymentSnapshot();
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json(
      {
        error: "deployment_unavailable",
        message,
        hint: "Definí RESERVEX_DEPLOYMENT_URL / RESERVEX_DEPLOYMENT_JSON, RESERVEX_DEPLOYMENT_PROFILE=localhost|cdk, RESERVEX_DEPLOYMENT_PATH, o deploy + sync.",
      },
      { status: 503 },
    );
  }
  const indexed = await readIndexedState();
  const pools = indexed ? poolsUsableForRouting(indexed.pools as Record<string, unknown>[]) : [];
  let decimals: number;
  try {
    decimals = getReserveXTokenDecimals(fromToken, dep);
  } catch {
    decimals = 6;
  }
  let atomic: bigint;
  try {
    atomic = parseUnits(amount, decimals);
  } catch {
    return NextResponse.json({ error: "bad_amount" }, { status: 400 });
  }

  const addr = serverContractAddresses();
  const rpc = getServerPublicClient();

  if (pools.length) {
    const iq = quoteRouteFromPools(pools, fromToken, toToken, atomic, slippageBps);
    if (!iq) return NextResponse.json({ error: "no_route" }, { status: 404 });

    if (rpc && addr.router) {
      const path = addressesForSymbolPath(iq.path, dep);
      if (path) {
        const merged = await quoteWithRouterWhenPossible(rpc, addr.router, path, atomic, iq, slippageBps);
        return NextResponse.json({
          source: "indexer+router",
          route: merged.path,
          expectedOut: merged.expectedOut,
          priceImpactBps: merged.priceImpactBps,
          poolFeeBps: merged.poolFeeBps,
          protocolFeeBps: merged.protocolFeeBps,
          minimumReceived: merged.minimumReceived,
        });
      }
    }

    return NextResponse.json({
      source: "indexer",
      route: iq.path,
      expectedOut: iq.expectedOut,
      priceImpactBps: iq.priceImpactBps,
      poolFeeBps: iq.poolFeeBps,
      protocolFeeBps: iq.protocolFeeBps,
      minimumReceived: iq.minimumReceived,
    });
  }

  if (rpc && addr.router) {
    const directPath = addressesForSymbolPath([fromToken, toToken], dep);
    if (directPath && directPath.length >= 2) {
      const stub = {
        path: [fromToken, toToken],
        hops: [],
        expectedOut: "0",
        priceImpactBps: 0,
        poolFeeBps: 30,
        protocolFeeBps: 3,
        minimumReceived: "0",
      };
      const merged = await quoteWithRouterWhenPossible(rpc, addr.router, directPath, atomic, stub, slippageBps);
      if (merged.expectedOut !== "0") {
        return NextResponse.json({
          source: "router",
          route: [fromToken, toToken],
          expectedOut: merged.expectedOut,
          priceImpactBps: merged.priceImpactBps,
          poolFeeBps: merged.poolFeeBps,
          protocolFeeBps: merged.protocolFeeBps,
          minimumReceived: merged.minimumReceived,
        });
      }
    }
  }

  return NextResponse.json(
    { error: "quote_unavailable", message: "Indexer con reservas o RESERVEX_RPC_URL + router requeridos." },
    { status: 503 },
  );
}
