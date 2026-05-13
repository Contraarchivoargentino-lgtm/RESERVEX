import { NextResponse } from "next/server";
import { MOCK_POOLS, MOCK_TOKENS } from "@/lib/mock-data";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";
import { getServerDeployment } from "@/lib/active-deployment";
import { getServerPublicClient, serverContractAddresses } from "@/lib/server-chain";
import { readPoolRiskRows, readTokenAllowed } from "@/lib/onchain-read";
import type { Address } from "viem";

function riskLetterToCategory(r: string): number {
  switch (r) {
    case "A":
      return 0;
    case "B":
      return 1;
    case "C":
      return 2;
    case "D":
      return 3;
    default:
      return 1;
  }
}

export type RiskApiPoolRow = {
  poolId: string;
  poolAddress: string;
  paused: boolean;
  maxSwapAmount: string;
  riskCategory: number;
};

export type RiskApiTokenRow = {
  symbol: string;
  address: string;
  allowed: boolean;
};

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "risk", 120))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }

  const generatedAt = new Date().toISOString();

  if (allowMockData()) {
    const pools: RiskApiPoolRow[] = MOCK_POOLS.map((p) => ({
      poolId: p.id,
      poolAddress: "",
      paused: false,
      maxSwapAmount: "0",
      riskCategory: riskLetterToCategory(p.risk),
    }));
    const tokens: RiskApiTokenRow[] = MOCK_TOKENS.slice(0, 12).map((t) => ({
      symbol: t.symbol,
      address: t.address,
      allowed: true,
    }));
    return NextResponse.json({
      source: "mock",
      generatedAt,
      rpcAvailable: false,
      disclaimer: "Datos de demostración; no reflejan riesgo on-chain hasta desactivar ALLOW_MOCK_DATA en prod.",
      pools,
      tokens,
    });
  }

  const addr = serverContractAddresses();
  const rpc = getServerPublicClient();
  if (!rpc || !addr.riskManager) {
    return NextResponse.json(
      {
        error: "risk_rpc_unconfigured",
        message: "RESERVEX_RPC_URL y riskManager en deployment requeridos.",
        generatedAt,
        rpcAvailable: false,
        pools: [] as RiskApiPoolRow[],
        tokens: [] as RiskApiTokenRow[],
      },
      { status: 503 },
    );
  }

  const deployment = getServerDeployment();
  const poolsRecord = deployment.pools as Record<string, { address: string }>;
  const entries = Object.entries(poolsRecord).filter(([, p]) => typeof p.address === "string" && p.address.startsWith("0x"));

  const addresses = entries.map(([, p]) => p.address as Address);
  let riskRows: Awaited<ReturnType<typeof readPoolRiskRows>> = [];
  try {
    riskRows = addresses.length ? await readPoolRiskRows(rpc, addr.riskManager, addresses) : [];
  } catch (e) {
    return NextResponse.json(
      {
        error: "risk_read_failed",
        message: e instanceof Error ? e.message : "unknown",
        generatedAt,
        rpcAvailable: true,
        pools: [] as RiskApiPoolRow[],
        tokens: [] as RiskApiTokenRow[],
      },
      { status: 503 },
    );
  }

  const byAddr = new Map(riskRows.map((r) => [r.pool.toLowerCase(), r]));
  const pools: RiskApiPoolRow[] = entries.map(([poolId, meta]) => {
    const row = byAddr.get(meta.address.toLowerCase());
    return {
      poolId,
      poolAddress: meta.address,
      paused: row?.paused ?? false,
      maxSwapAmount: row?.maxSwapAmount ?? "0",
      riskCategory: row?.riskCategory ?? 0,
    };
  });

  const tokens: RiskApiTokenRow[] = [];
  for (const t of Object.values(deployment.tokens ?? {})) {
    const a = String(t.address ?? "");
    if (!a.startsWith("0x")) continue;
    try {
      const allowed = await readTokenAllowed(rpc, addr.riskManager, a as Address);
      tokens.push({ symbol: t.symbol, address: a, allowed });
    } catch {
      tokens.push({ symbol: t.symbol, address: a, allowed: false });
    }
  }

  return NextResponse.json({
    source: "onchain",
    generatedAt,
    rpcAvailable: true,
    pools,
    tokens,
  });
}
