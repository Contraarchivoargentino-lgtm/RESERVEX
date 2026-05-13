/**
 * Política de reparto de arbitraje: objetivo (Retail / Wholesale) vs implementación on-chain actual.
 * Contrato hoy: `protocolFee = profit * arbitrageProfitShareBps / 10_000` → solo `TreasuryFund.GrowthFund`.
 */

export type ArbitrageClientTier = "retail" | "wholesale";

/** Porcentajes del *profit bruto* (objetivo de gobernanza; no implementados byte a byte). */
export const ARBITRAGE_TARGET_SPLITS: Record<
  ArbitrageClientTier,
  { executorPct: number; treasuryPct: number; riskPct: number; infrastructurePct: number }
> = {
  retail: { executorPct: 80, treasuryPct: 15, riskPct: 5, infrastructurePct: 0 },
  wholesale: { executorPct: 75, treasuryPct: 15, riskPct: 5, infrastructurePct: 5 },
};

export const ARBITRAGE_ON_CHAIN_ACTUAL = {
  description:
    "Un solo parámetro `arbitrageProfitShareBps`. Toda la porción protocolo se acredita a `TreasuryFund.GrowthFund`. El ejecutor retiene `profit - protocolFee` (en el token de arbitraje). Gas nativo (RXG/ETH) lo paga el caller.",
  protocolDestinationFund: "GrowthFund" as const,
};

export type ModeledArbitrageRevenue = {
  grossProfit: bigint;
  gasCostEstimate: bigint;
  netAfterGasEstimate: bigint;
  /** Modelo objetivo (política). */
  target: {
    tier: ArbitrageClientTier;
    executor: bigint;
    treasury: bigint;
    risk: bigint;
    infrastructure: bigint;
  };
  /** Lo que hace el bytecode hoy. */
  onChain: {
    protocolToGrowthFund: bigint;
    executorKeeps: bigint;
    protocolShareBps: number;
  };
};

/**
 * `gasCostEstimate` debe estar en la misma unidad que `grossProfit` si querés comparar; si no conocés tipo de cambio gas/token, pasá 0n y tratá net como indicativo.
 */
export function modelArbitrageRevenue(params: {
  grossProfit: bigint;
  gasCostEstimate: bigint;
  tier: ArbitrageClientTier;
  arbitrageProfitShareBps: number;
}): ModeledArbitrageRevenue {
  const { grossProfit, gasCostEstimate, tier, arbitrageProfitShareBps } = params;
  const netAfterGasEstimate = grossProfit > gasCostEstimate ? grossProfit - gasCostEstimate : 0n;

  const spl = ARBITRAGE_TARGET_SPLITS[tier];
  const target = {
    tier,
    executor: (grossProfit * BigInt(spl.executorPct)) / 100n,
    treasury: (grossProfit * BigInt(spl.treasuryPct)) / 100n,
    risk: (grossProfit * BigInt(spl.riskPct)) / 100n,
    infrastructure: (grossProfit * BigInt(spl.infrastructurePct)) / 100n,
  };

  const protocolToGrowthFund = (grossProfit * BigInt(arbitrageProfitShareBps)) / 10_000n;
  const executorKeeps = grossProfit - protocolToGrowthFund;

  return {
    grossProfit,
    gasCostEstimate,
    netAfterGasEstimate,
    target,
    onChain: {
      protocolToGrowthFund,
      executorKeeps,
      protocolShareBps: arbitrageProfitShareBps,
    },
  };
}
