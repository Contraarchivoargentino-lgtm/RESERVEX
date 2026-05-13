import { MOCK_POOLS, type MockPool } from "@/lib/mock-data";

const BPS = 10_000;

export type RiskFlag = { code: string; severity: "low" | "medium" | "high"; message: string; poolId?: string };

export function calculatePoolRisk(pool: MockPool): MockPool["risk"] {
  return pool.risk;
}

export function calculateTokenExposure(symbol: string): number {
  let sum = 0n;
  for (const p of MOCK_POOLS) {
    if (p.token0.symbol === symbol) sum += BigInt(p.reserve0);
    if (p.token1.symbol === symbol) sum += BigInt(p.reserve1);
  }
  return Number(sum);
}

export function calculateLiquidityConcentration(pool: MockPool): number {
  const t = BigInt(pool.reserve0) + BigInt(pool.reserve1);
  if (t === 0n) return 0;
  const max = BigInt(pool.reserve0) > BigInt(pool.reserve1) ? BigInt(pool.reserve0) : BigInt(pool.reserve1);
  return Number((max * 10000n) / t) / 100;
}

export function calculateMaxRecommendedTrade(pool: MockPool): string {
  const r0 = BigInt(pool.reserve0);
  const r1 = BigInt(pool.reserve1);
  const min = r0 < r1 ? r0 : r1;
  return (min / 100n).toString();
}

export function detectImbalancedPool(pool: MockPool, thresholdBps = 2000): boolean {
  const r0 = BigInt(pool.reserve0);
  const r1 = BigInt(pool.reserve1);
  if (r0 === 0n || r1 === 0n) return true;
  const ratio = r0 > r1 ? Number((r0 * BigInt(BPS)) / r1) / BPS : Number((r1 * BigInt(BPS)) / r0) / BPS;
  return ratio > 1 + thresholdBps / BPS;
}

export function detectLowLiquidity(pool: MockPool, minReserve: bigint): boolean {
  return BigInt(pool.reserve0) < minReserve || BigInt(pool.reserve1) < minReserve;
}

export function generateRiskFlags(): RiskFlag[] {
  const flags: RiskFlag[] = [];
  for (const p of MOCK_POOLS) {
    if (detectImbalancedPool(p)) {
      flags.push({ code: "imbalance", severity: "medium", message: "Reservas desbalanceadas", poolId: p.id });
    }
    if (detectLowLiquidity(p, 500n)) {
      flags.push({ code: "low_liq", severity: "high", message: "Liquidez baja relativa", poolId: p.id });
    }
  }
  return flags;
}