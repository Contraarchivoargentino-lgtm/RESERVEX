import { NextResponse } from "next/server";
import { parseUnits } from "viem";
import { quoteRoute, buildSwapTransaction } from "@/lib/engines/router-engine";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { requireApiScopes } from "@/lib/api-enforce";
import { readIndexedState } from "@/lib/indexer-store";
import { poolsUsableForRouting, quoteRouteFromPools } from "@/lib/routing-from-indexed";
import { getReserveXTokenDecimals } from "@/lib/reservex-deployment";
import { addressesForSymbolPath } from "@/lib/symbol-token-path";
import { getServerPublicClient, serverContractAddresses } from "@/lib/server-chain";
import { encodeSwapCalldata, quoteWithRouterWhenPossible, readRouterAmountsOut } from "@/lib/onchain-read";
import type { Address } from "viem";
import type { ReserveXDeploymentSnapshot } from "@/lib/active-deployment";
import { readServerDeploymentSnapshot } from "@/lib/server-read-deployment";

export async function POST(req: Request) {
  const gate = await requireApiScopes(req, ["write:build"]);
  if (gate) return gate;
  if (!(await rateLimitForRequest(req, "build-swap", 30))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  const fromToken = body.fromToken ?? "mUSDC";
  const toToken = body.toToken ?? "mUSDT";
  const amount = body.amount ?? "10000";
  const slippageBps = Number(body.slippageBps ?? 20);
  const recipient = (body.recipient ?? body.to) as Address | undefined;

  if (allowMockData()) {
    const atomic = (BigInt(amount) * 1_000_000n).toString();
    const q = quoteRoute(fromToken, toToken, atomic, slippageBps);
    if (!q) return NextResponse.json({ error: "no_route" }, { status: 404 });
    return NextResponse.json({ tx: { to: "0xROUTER_PLACEHOLDER", data: buildSwapTransaction(q), value: "0" } });
  }

  if (!recipient || !recipient.startsWith("0x") || recipient.length !== 42) {
    return NextResponse.json({ error: "recipient_required", message: "Indicá recipient (address) para calldata real." }, { status: 400 });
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
        hint: "Definí RESERVEX_DEPLOYMENT_URL / RESERVEX_DEPLOYMENT_JSON, RESERVEX_DEPLOYMENT_PROFILE, RESERVEX_DEPLOYMENT_PATH, o corré sync-web-deployments en local.",
      },
      { status: 503 },
    );
  }
  const dec = getReserveXTokenDecimals(fromToken, dep);

  let amountIn: bigint;
  try {
    amountIn = parseUnits(String(amount), dec);
  } catch {
    return NextResponse.json({ error: "bad_amount" }, { status: 400 });
  }

  const indexed = await readIndexedState();
  const pools = indexed ? poolsUsableForRouting(indexed.pools as Record<string, unknown>[]) : [];
  const addrs = serverContractAddresses();
  const rpc = getServerPublicClient();

  if (!addrs.router) {
    return NextResponse.json({ error: "router_unconfigured" }, { status: 503 });
  }

  let pathSyms: string[];
  let minOut: bigint;

  if (pools.length) {
    const iq = quoteRouteFromPools(pools, fromToken, toToken, amountIn, slippageBps);
    if (!iq) return NextResponse.json({ error: "no_route" }, { status: 404 });
    pathSyms = iq.path;
    minOut = BigInt(iq.minimumReceived);

    if (rpc) {
      const pathAddr = addressesForSymbolPath(iq.path, dep);
      if (pathAddr) {
        const merged = await quoteWithRouterWhenPossible(rpc, addrs.router, pathAddr, amountIn, iq, slippageBps);
        minOut = BigInt(merged.minimumReceived);
      }
    }
  } else {
    pathSyms = [fromToken, toToken];
    const directPath = addressesForSymbolPath(pathSyms, dep);
    if (!rpc || !directPath) {
      return NextResponse.json({ error: "no_route" }, { status: 404 });
    }
    const amounts = await readRouterAmountsOut(rpc, addrs.router, amountIn, directPath);
    if (!amounts || amounts.length < 2) return NextResponse.json({ error: "no_route" }, { status: 404 });
    const out = amounts[amounts.length - 1]!;
    minOut = (out * BigInt(10_000 - slippageBps)) / 10_000n;
  }

  const pathAddr = addressesForSymbolPath(pathSyms, dep);
  if (!pathAddr) return NextResponse.json({ error: "token_resolve_failed" }, { status: 400 });

  const deadline = BigInt(Math.floor(Date.now() / 1000) + Number(body.deadlineSecs ?? 600));
  const data = encodeSwapCalldata(amountIn, minOut, pathAddr, recipient, deadline);

  return NextResponse.json({
    tx: { to: addrs.router, data, value: "0" },
    path: pathSyms,
    amountIn: amountIn.toString(),
    amountOutMin: minOut.toString(),
    deadline: deadline.toString(),
  });
}
