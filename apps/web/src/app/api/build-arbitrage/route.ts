import { NextResponse } from "next/server";
import { buildArbitrageTx } from "@/lib/engines/arbitrage-engine";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { requireApiScopes } from "@/lib/api-enforce";
import { serverContractAddresses, getServerPublicClient } from "@/lib/server-chain";
import { encodeArbCalldata } from "@/lib/onchain-read";
import type { ReserveXDeploymentSnapshot } from "@/lib/active-deployment";
import { readServerDeploymentSnapshot } from "@/lib/server-read-deployment";
import { getReserveXTokenAddress } from "@/lib/reservex-deployment";
import type { Address } from "viem";

export async function POST(req: Request) {
  const gate = await requireApiScopes(req, ["write:build"]);
  if (gate) return gate;
  if (!(await rateLimitForRequest(req, "build-arb", 30))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));

  if (allowMockData()) {
    const poolBuy = body.poolBuy ?? "mUSDC-mUSDT";
    const poolSell = body.poolSell ?? "mUSDC-mUSDT-B";
    return NextResponse.json({
      tx: { to: "0xARB_PLACEHOLDER", data: buildArbitrageTx(poolBuy, poolSell), value: "0" },
    });
  }

  const exec = serverContractAddresses().arbitrageExecutor;
  const poolBuy = body.poolBuyAddress as Address | undefined;
  const poolSell = body.poolSellAddress as Address | undefined;
  const tokenStartSym = body.tokenStart as string | undefined;
  const amountIn = BigInt(body.amountIn ?? "0");
  const minProfit = BigInt(body.minProfit ?? "0");
  const maxSlippageBps = Number(body.maxSlippageBps ?? 50);
  const recipientGasCheck = getServerPublicClient();

  if (!exec || !poolBuy || !poolSell || !tokenStartSym || amountIn <= 0n) {
    return NextResponse.json(
      { error: "bad_request", message: "poolBuyAddress, poolSellAddress, tokenStart, amountIn requeridos." },
      { status: 400 },
    );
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
  const tokenStart = getReserveXTokenAddress(tokenStartSym, dep);
  if (!tokenStart) {
    return NextResponse.json({ error: "token_resolve_failed", symbol: tokenStartSym }, { status: 400 });
  }

  const deadline = BigInt(Math.floor(Date.now() / 1000) + Number(body.deadlineSecs ?? 600));
  const data = encodeArbCalldata(poolBuy, poolSell, tokenStart, amountIn, minProfit, maxSlippageBps, deadline);

  return NextResponse.json({
    tx: { to: exec, data, value: "0" },
    simulated: Boolean(recipientGasCheck),
    disclaimer:
      "Calldata para ReserveXArbitrageExecutor según parámetros enviados. Verificá minProfit, pool addresses y balances antes de broadcast; el servidor no simula profit final.",
  });
}
