import { MOCK_POOLS, type MockPool } from "@/lib/mock-data";
import type { IndexedPoolLike } from "@/lib/routing-from-indexed";

const BPS = 10_000;

/** Arrastre ilustrativo (gas+slippage) en unidades de “bps de spread”; no sustituye simulación on-chain. */
export const ILLUSTRATIVE_ARB_COST_DRAG_BPS = 12;

export type ArbOpportunity = {
  pair: string;
  poolBuy: string;
  poolSell: string;
  spreadBps: number;
  estGasUsd: string;
  feesBps: number;
  netProfitUsd: string;
  netSpreadAfterCostsBps: number;
  risk: MockPool["risk"];
  tokenStart: string;
  poolBuyAddress?: string;
  poolSellAddress?: string;
  executionMode: "informational";
  executableOnChain: boolean;
  notes?: string;
};

function spot(pool: MockPool, tokenIn: string): number {
  const is0 = tokenIn === pool.token0.symbol;
  const rIn = is0 ? Number(pool.reserve0) : Number(pool.reserve1);
  const rOut = is0 ? Number(pool.reserve1) : Number(pool.reserve0);
  if (rIn <= 0) return 0;
  return rOut / rIn;
}

export function scanInternalPools(): MockPool[] {
  return MOCK_POOLS;
}

export function calculateGrossSpread(poolA: MockPool, poolB: MockPool, tokenIn: string): number {
  const sa = spot(poolA, tokenIn);
  const sb = spot(poolB, tokenIn);
  if (sa <= 0 || sb <= 0) return 0;
  return Math.round((Math.abs(sa - sb) / Math.min(sa, sb)) * BPS);
}

export function estimateGasCost(): bigint {
  return 150000n * 5n;
}

export function calculateNetProfit(grossBps: number, feesBps: number): number {
  return Math.max(grossBps - feesBps, 0);
}

export function filterByMinProfit(ops: ArbOpportunity[], minProfitBps: number): ArbOpportunity[] {
  return ops.filter((o) => o.spreadBps >= minProfitBps);
}

export function rankOpportunities(ops: ArbOpportunity[]): ArbOpportunity[] {
  return [...ops].sort((a, b) => b.netSpreadAfterCostsBps - a.netSpreadAfterCostsBps);
}

function withExecutionSemantics(
  base: Omit<ArbOpportunity, "executionMode" | "executableOnChain" | "notes">,
  notes?: string,
): ArbOpportunity {
  const viable = base.netSpreadAfterCostsBps > 0;
  return {
    ...base,
    executionMode: "informational",
    executableOnChain: false,
    notes:
      (notes ? `${notes} ` : "") +
      (viable
        ? "Spread neto modelo lite > 0; no ejecutable sin minProfit on-chain y gas nativo."
        : "Excluida como oportunidad útil: spread neto ≤ 0 tras arrastre ilustrativo."),
  };
}

function riskFromCategory(cat?: number): MockPool["risk"] {
  switch (cat) {
    case 0:
      return "A";
    case 1:
      return "B";
    case 2:
      return "C";
    case 3:
      return "D";
    default:
      return "B";
  }
}

function spotIndexed(pool: IndexedPoolLike, tokenIn: string): number {
  const is0 = tokenIn === pool.token0;
  const rIn = is0 ? Number(pool.reserve0) : Number(pool.reserve1);
  const rOut = is0 ? Number(pool.reserve1) : Number(pool.reserve0);
  if (rIn <= 0) return 0;
  return rOut / rIn;
}

export function calculateGrossSpreadIndexed(poolA: IndexedPoolLike, poolB: IndexedPoolLike, tokenIn: string): number {
  const sa = spotIndexed(poolA, tokenIn);
  const sb = spotIndexed(poolB, tokenIn);
  if (sa <= 0 || sb <= 0) return 0;
  return Math.round((Math.abs(sa - sb) / Math.min(sa, sb)) * BPS);
}

export function findArbitrageFromIndexedPools(pools: IndexedPoolLike[], minSpreadBps = 5): ArbOpportunity[] {
  const usable = pools.filter((p) => BigInt(p.reserve0 || "0") > 0n && BigInt(p.reserve1 || "0") > 0n);
  const out: ArbOpportunity[] = [];
  for (let i = 0; i < usable.length; i++) {
    for (let j = i + 1; j < usable.length; j++) {
      const a = usable[i];
      const b = usable[j];
      if (!(a.token0 === b.token0 && a.token1 === b.token1)) continue;
      const tokenStart = a.token0;
      const spread = calculateGrossSpreadIndexed(a, b, tokenStart);
      if (spread < minSpreadBps) continue;
      const feeA = a.feeTotalBps ?? 30;
      const feeB = b.feeTotalBps ?? 30;
      const feesBps = feeA + feeB + 5;
      const net = calculateNetProfit(spread, feesBps);
      const netSpreadAfterCostsBps = net - ILLUSTRATIVE_ARB_COST_DRAG_BPS;
      if (netSpreadAfterCostsBps <= 0) continue;
      out.push(
        withExecutionSemantics({
          pair: `${a.token0}/${a.token1}`,
          poolBuy: a.id,
          poolSell: b.id,
          spreadBps: spread,
          estGasUsd: "gas nativo no verificado en esta vista",
          feesBps,
          netProfitUsd: "—",
          netSpreadAfterCostsBps,
          risk: riskFromCategory(a.riskCategory),
          tokenStart,
          poolBuyAddress: a.address,
          poolSellAddress: b.address,
        }),
      );
    }
  }
  return rankOpportunities(filterByMinProfit(out, 8));
}

export function findStablecoinArbitrage(): ArbOpportunity[] {
  const pools = MOCK_POOLS;
  const out: ArbOpportunity[] = [];
  for (let i = 0; i < pools.length; i++) {
    for (let j = i + 1; j < pools.length; j++) {
      const a = pools[i];
      const b = pools[j];
      if (!(a.token0.symbol === b.token0.symbol && a.token1.symbol === b.token1.symbol)) continue;
      const tokenStart = a.token0.symbol;
      const spread = calculateGrossSpread(a, b, tokenStart);
      if (spread < 5) continue;
      const feesBps = a.feeBps + b.feeBps + 5;
      const net = calculateNetProfit(spread, feesBps);
      const netSpreadAfterCostsBps = net - ILLUSTRATIVE_ARB_COST_DRAG_BPS;
      if (netSpreadAfterCostsBps <= 0) continue;
      out.push(
        withExecutionSemantics(
          {
            pair: `${a.token0.symbol}/${a.token1.symbol}`,
            poolBuy: a.id,
            poolSell: b.id,
            spreadBps: spread,
            estGasUsd: "gas nativo no verificado en esta vista",
            feesBps,
            netProfitUsd: "—",
            netSpreadAfterCostsBps,
            risk: a.risk,
            tokenStart,
          },
          "Datos desde motor mock; solo para desarrollo con ALLOW_MOCK_DATA.",
        ),
      );
    }
  }
  return rankOpportunities(filterByMinProfit(out, 8));
}

export function buildArbitrageTx(poolBuy: string, poolSell: string): `0x${string}` {
  const payload = `arb|${poolBuy}|${poolSell}`;
  const hex = Array.from(new TextEncoder().encode(payload), (b) => b.toString(16).padStart(2, "0")).join("");
  return `0x${hex}` as `0x${string}`;
}

export function simulateExecution(op: ArbOpportunity, minProfitBps: number): { ok: boolean; reason?: string } {
  if (op.spreadBps < minProfitBps) return { ok: false, reason: "spread_insufficient" };
  const net = calculateNetProfit(op.spreadBps, op.feesBps);
  if (net <= 0) return { ok: false, reason: "unprofitable_after_fees" };
  if (op.netSpreadAfterCostsBps <= 0) return { ok: false, reason: "unprofitable_after_cost_drag" };
  return { ok: true };
}
