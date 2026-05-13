import type { ProductFeeLane } from "@/lib/economics/policy-fees";
import { FEE_LANES, allocateSwapFeeComponents, type PoolFeesBps } from "@/lib/economics/policy-fees";
import { MOCK_POOLS } from "@/lib/mock-data";

const BPS = 10_000;

export type TreasuryReport = {
  dataScope: "indexer" | "no_snapshot" | "mock_fallback";
  protocolRevenueByToken: Record<string, string>;
  note: string;
  feeTemplatesNote: string;
};

/** @deprecated Usá `allocateSwapFeeComponents` y `FEE_LANES`. */
export function calculateFeeDistribution(lane: ProductFeeLane) {
  const meta = FEE_LANES.find((x) => x.lane === lane) ?? FEE_LANES[0];
  return feeSplitPercentDisplayCompat(meta.fees);
}

function feeSplitPercentDisplayCompat(fees: PoolFeesBps) {
  if (fees.totalBps <= 0) return { lp: 0, treasury: 0, risk: 0, growth: 0 };
  return {
    lp: Math.round((100 * fees.lpBps) / fees.totalBps),
    treasury: Math.round((100 * fees.treasuryBps) / fees.totalBps),
    risk: Math.round((100 * fees.riskBps) / fees.totalBps),
    growth: Math.round((100 * fees.growthBps) / fees.totalBps),
  };
}

export function allocateSwapFeeFromLane(amountIn: bigint, lane: ProductFeeLane) {
  const meta = FEE_LANES.find((x) => x.lane === lane) ?? FEE_LANES[0];
  return allocateSwapFeeComponents(amountIn, meta.fees);
}

/**
 * Agrega montos en treasury por token (eventos indexer). `fund` opcional para filtrar.
 */
export function aggregateTreasuryDepositsFromIndexer(
  events: Array<{ token?: string; amount?: string; fund?: string } | undefined>,
  fundFilter?: string,
): Record<string, bigint> {
  const out: Record<string, bigint> = {};
  for (const e of events) {
    if (!e?.token || e.amount === undefined) continue;
    if (fundFilter !== undefined && e.fund !== fundFilter) continue;
    const sym = e.token;
    out[sym] = (out[sym] ?? 0n) + BigInt(e.amount);
  }
  return out;
}

export function buildTreasuryReportFromIndexer(events: Array<{ token?: string; amount?: string; fund?: string }>): TreasuryReport {
  const totalByToken = aggregateTreasuryDepositsFromIndexer(events);
  const serialized: Record<string, string> = {};
  for (const [k, v] of Object.entries(totalByToken)) {
    serialized[k] = v.toString();
  }
  return {
    dataScope: "indexer",
    protocolRevenueByToken: serialized,
    note: "Montos brutos por token según eventos indexados (sin conversión USD).",
    feeTemplatesNote: "Plantillas por categoría en `lib/economics/policy-fees.ts`.",
  };
}

export function emptyTreasuryReport(reason: string): TreasuryReport {
  return {
    dataScope: "no_snapshot",
    protocolRevenueByToken: {},
    note: reason,
    feeTemplatesNote: "Sin indexer no hay ingresos atribuibles on-chain en esta vista.",
  };
}

/** @deprecated Usá `allocateSwapFeeComponents`. */
export function calculateFeeDistributionAmount(
  amountIn: bigint,
  _totalFeeBps: number,
  dist: { lp: number; treasury: number; risk: number; growth: number },
) {
  const total = (amountIn * BigInt(_totalFeeBps)) / BigInt(BPS);
  return {
    lp: (total * BigInt(dist.lp)) / 100n,
    treasury: (total * BigInt(dist.treasury)) / 100n,
    risk: (total * BigInt(dist.risk)) / 100n,
    growth: (total * BigInt(dist.growth)) / 100n,
  };
}

export function estimateTvlFromMocks(): string {
  let sum = 0n;
  for (const p of MOCK_POOLS) {
    sum += BigInt(p.reserve0) + BigInt(p.reserve1);
  }
  return sum.toString();
}
