import type { LiquidityCampaign } from "./policy-incentives";

export type PoolHealth =
  | "profitable"
  | "strategic"
  | "underused"
  | "should_reduce_incentives"
  | "should_pause_or_deprecate";

export type PoolProfitInputPool = {
  address: string;
  id?: string;
  reserve0: string;
  reserve1: string;
  feeTotalBps?: number;
  riskCategory?: number;
};

export type PoolProfitRow = {
  poolAddress: string;
  poolId: string;
  /** Ingresos protocolo atribuibles (indexer: suma de `treasuryEvents` con payer = pool). */
  poolRevenue: bigint;
  poolCost: bigint;
  poolProfit: bigint;
  /** Índice bruto de liquidez (suma reserves; decimales mezclados = aproximación). */
  tvlIndex: bigint;
  volumeGross: bigint;
  /** fee total * volumen / 10_000 (parte del trade; el reparto LP/treasury lo fija FeeManager). */
  estimatedFeeOnVolume: bigint;
  sponsorIncentivesBudget: bigint;
  riskBudgetAttributed: bigint;
  maintenanceCost: bigint;
  revenuePerTvlBps: number;
  volumePerTvlBps: number;
  health: PoolHealth;
};

function normAddr(a: string) {
  return a.toLowerCase();
}

/**
 * Ingresos: eventos de tesorería originados por el pool (fees swap que llegan a buckets).
 * Costos: presupuesto de campañas activas (incentivos LP) + mantenimiento modelado.
 */
export function computePoolProfitability(params: {
  pools: PoolProfitInputPool[];
  swaps: Array<{ pool?: string; amountIn?: string }>;
  treasuryEvents: Array<{ payer?: string; amount?: string }>;
  campaigns?: LiquidityCampaign[];
  maintenancePerPool?: bigint;
}): PoolProfitRow[] {
  const maintenance = params.maintenancePerPool ?? 0n;
  const volByPool = new Map<string, bigint>();
  for (const s of params.swaps) {
    const p = s.pool ? normAddr(s.pool) : "";
    if (!p) continue;
    const v = BigInt(s.amountIn ?? "0");
    volByPool.set(p, (volByPool.get(p) ?? 0n) + v);
  }

  const revenueByPool = new Map<string, bigint>();
  for (const te of params.treasuryEvents) {
    const payer = te.payer ? normAddr(te.payer) : "";
    if (!payer) continue;
    const amt = BigInt(te.amount ?? "0");
    revenueByPool.set(payer, (revenueByPool.get(payer) ?? 0n) + amt);
  }

  const activeCampaigns = (params.campaigns ?? []).filter((c) => c.status === "active");
  const incentiveBudgetByPool = new Map<string, bigint>();
  for (const c of activeCampaigns) {
    const key = c.targetPool.startsWith("0x") ? normAddr(c.targetPool) : c.targetPool;
    const cap = BigInt(c.maxReward ?? "0");
    incentiveBudgetByPool.set(key, (incentiveBudgetByPool.get(key) ?? 0n) + cap);
  }

  const rows: PoolProfitRow[] = [];
  for (const pool of params.pools) {
    const addr = normAddr(pool.address);
    const poolId = pool.id ?? addr.slice(0, 10);
    const r0 = BigInt(pool.reserve0 || "0");
    const r1 = BigInt(pool.reserve1 || "0");
    const tvlIndex = r0 + r1;
    const volumeGross = volByPool.get(addr) ?? 0n;

    const poolRevenue = revenueByPool.get(addr) ?? 0n;
    const feeBps = pool.feeTotalBps ?? 10;
    const estimatedFeeOnVolume = (volumeGross * BigInt(feeBps)) / 10_000n;

    const sponsorIncentivesBudget = incentiveBudgetByPool.get(addr) ?? incentiveBudgetByPool.get(poolId) ?? 0n;

    const riskBudgetAttributed = pool.riskCategory === 3 ? sponsorIncentivesBudget / 4n : sponsorIncentivesBudget / 10n;
    const poolCost = sponsorIncentivesBudget + riskBudgetAttributed + maintenance;
    const poolProfit = poolRevenue - poolCost;

    const revenuePerTvlBps = tvlIndex > 0n ? Number((poolRevenue * 10_000n) / tvlIndex) : 0;
    const volumePerTvlBps = tvlIndex > 0n ? Number((volumeGross * 10_000n) / tvlIndex) : 0;

    let health: PoolHealth = "strategic";
    if (tvlIndex === 0n) health = "should_pause_or_deprecate";
    else if (volumePerTvlBps < 5 && volumeGross < 10_000n) health = "underused";
    else if (poolProfit > 0n && volumeGross > 0n) health = "profitable";
    if (sponsorIncentivesBudget > 0n && volumeGross === 0n) health = "should_reduce_incentives";
    if (pool.riskCategory === 3 && poolRevenue < poolCost && poolProfit < 0n) health = "should_pause_or_deprecate";

    rows.push({
      poolAddress: pool.address,
      poolId,
      poolRevenue,
      poolCost,
      poolProfit,
      tvlIndex,
      volumeGross,
      estimatedFeeOnVolume,
      sponsorIncentivesBudget,
      riskBudgetAttributed,
      maintenanceCost: maintenance,
      revenuePerTvlBps,
      volumePerTvlBps,
      health,
    });
  }

  return rows;
}
