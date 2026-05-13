import type { Address } from "viem";
import { getServerDeployment, type ReserveXDeploymentSnapshot } from "@/lib/active-deployment";
import { getServerPublicClient } from "@/lib/server-chain";
import { readIndexedState, type IndexedState } from "@/lib/indexer-store";
import { readPoolRiskRows } from "@/lib/onchain-read";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { computePoolHealth, type PoolHealthResult } from "@/lib/pool-health";

type DeploymentPool = {
  address: string;
  token0: string;
  token1: string;
  riskCategory: number;
};

function tokenMetaByAddress(
  tokens: ReserveXDeploymentSnapshot["tokens"],
  addr: string,
): { symbol: string; decimals: number } | null {
  const a = addr.toLowerCase();
  for (const t of Object.values(tokens)) {
    if (String(t.address).toLowerCase() === a) {
      return { symbol: t.symbol, decimals: t.decimals };
    }
  }
  return null;
}

export type PoolHealthReport = {
  generatedAt: string;
  chainId: number | null;
  rpcAvailable: boolean;
  indexerPresent: boolean;
  pools: PoolHealthResult[];
  errors: string[];
};

export async function buildPoolHealthReport(): Promise<PoolHealthReport> {
  const generatedAt = new Date().toISOString();
  const errors: string[] = [];
  const deployment = getServerDeployment();
  const chainId = deployment.chainId ?? null;

  const indexed = await readIndexedState();
  const indexerPresent = Boolean(indexed?.pools?.length);
  const swaps = (indexed?.swaps ?? []) as { pool?: string }[];
  const swapCountByPool: Record<string, number> = {};
  for (const s of swaps) {
    if (!s.pool) continue;
    const k = String(s.pool).toLowerCase();
    swapCountByPool[k] = (swapCountByPool[k] ?? 0) + 1;
  }

  const client = getServerPublicClient();
  const rpcAvailable = Boolean(client);

  const riskManager = deployment.contracts.riskManager as Address | undefined;
  const poolsRecord = deployment.pools as Record<string, DeploymentPool>;
  const entries = Object.entries(poolsRecord);

  const addresses = entries.map(([, p]) => p.address as Address);
  let riskRows: Awaited<ReturnType<typeof readPoolRiskRows>> = [];
  if (client && riskManager) {
    try {
      riskRows = await readPoolRiskRows(client, riskManager, addresses);
    } catch (e) {
      errors.push(e instanceof Error ? e.message : "risk_read_failed");
    }
  }

  const riskMap = new Map<string, (typeof riskRows)[0]>();
  for (const r of riskRows) {
    riskMap.set(String(r.pool).toLowerCase(), r);
  }

  const ixPoolByAddr = new Map<string, IndexedState["pools"][number]>();
  const ixPoolById = new Map<string, IndexedState["pools"][number]>();
  if (indexed?.pools) {
    for (const p of indexed.pools) {
      if (p.id) ixPoolById.set(String(p.id), p);
      if (p.address) ixPoolByAddr.set(String(p.address).toLowerCase(), p);
    }
  }

  const results: PoolHealthResult[] = [];

  for (const [poolId, meta] of entries) {
    const addr = meta.address;
    const addrLower = addr.toLowerCase();

    const t0 = tokenMetaByAddress(deployment.tokens, meta.token0);
    const t1 = tokenMetaByAddress(deployment.tokens, meta.token1);
    if (!t0 || !t1) {
      errors.push(`token_meta_missing:${poolId}`);
      results.push(
        computePoolHealth({
          poolId,
          poolAddress: addr,
          token0Symbol: "?",
          token1Symbol: "?",
          token0Decimals: 18,
          token1Decimals: 18,
          reserve0: 0n,
          reserve1: 0n,
          feeTotalBps: 10,
          riskCategory: meta.riskCategory ?? 0,
          paused: riskMap.get(addrLower)?.paused ?? false,
          maxSwapAmount: BigInt(riskMap.get(addrLower)?.maxSwapAmount ?? "0"),
          swapCountIndexed: swapCountByPool[addrLower] ?? 0,
          hasIndexerSwapData: swaps.length > 0,
        }),
      );
      continue;
    }

    let reserve0 = 0n;
    let reserve1 = 0n;
    let feeTotalBps = 10;

    const ix =
      ixPoolById.get(poolId) ?? ixPoolByAddr.get(addrLower);
    if (ix) {
      feeTotalBps = typeof ix.feeTotalBps === "number" ? ix.feeTotalBps : Number(ix.feeTotalBps ?? 10);
      try {
        reserve0 = BigInt(String(ix.reserve0 ?? "0"));
        reserve1 = BigInt(String(ix.reserve1 ?? "0"));
      } catch {
        reserve0 = 0n;
        reserve1 = 0n;
      }
    }

    if (client) {
      try {
        const r = await client.readContract({
          address: addr as Address,
          abi: RESERVEX_ABIS.reserveXPool,
          functionName: "getReserves",
        });
        const tuple = r as readonly [bigint, bigint];
        reserve0 = tuple[0];
        reserve1 = tuple[1];
      } catch {
        if (reserve0 === 0n && reserve1 === 0n) {
          errors.push(`getReserves_failed:${poolId}`);
        }
      }
    }

    const risk = riskMap.get(addrLower);
    const paused = risk?.paused ?? false;
    const maxSwapAmount = BigInt(risk?.maxSwapAmount ?? "0");
    const riskCategory = risk?.riskCategory ?? meta.riskCategory ?? 0;

    results.push(
      computePoolHealth({
        poolId,
        poolAddress: addr,
        token0Symbol: t0.symbol,
        token1Symbol: t1.symbol,
        token0Decimals: t0.decimals,
        token1Decimals: t1.decimals,
        reserve0,
        reserve1,
        feeTotalBps,
        riskCategory,
        paused,
        maxSwapAmount,
        swapCountIndexed: swapCountByPool[addrLower] ?? 0,
        hasIndexerSwapData: swaps.length > 0,
      }),
    );
  }

  return {
    generatedAt,
    chainId,
    rpcAvailable,
    indexerPresent,
    pools: results,
    errors,
  };
}
