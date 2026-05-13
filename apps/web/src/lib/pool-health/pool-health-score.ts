import type {
  PoolHealthBreakdown,
  PoolHealthInput,
  PoolHealthLabel,
  PoolHealthResult,
  PoolHealthFieldSource,
} from "./pool-health-types";
import { depthGeometricScore, valueImbalanceRatio, humanPair } from "./pool-health-utils";
import { labelVisual } from "./pool-health-labels";

function pickLabel(input: PoolHealthInput, breakdown: PoolHealthBreakdown, baseScore: number): PoolHealthLabel {
  const { v0, v1 } = humanPair(input.reserve0, input.reserve1, input.token0Decimals, input.token1Decimals);
  if (v0 <= 0 || v1 <= 0) return "Unknown";

  if (input.paused) return "HighRisk";

  if (breakdown.imbalanceRatio >= 0.42 && baseScore < 72) return "Imbalanced";
  if (breakdown.imbalanceRatio >= 0.42) return "Imbalanced";

  const experimental = input.riskCategory >= 3;
  if (experimental && (breakdown.depthScore < 0.35 || breakdown.imbalanceRatio > 0.3)) return "HighRisk";

  if (input.maxSwapAmount === 0n && !input.paused) {
    return "HighRisk";
  }

  if (breakdown.depthScore < 0.12 && baseScore < 40) return "DeprecateCandidate";

  if (input.hasIndexerSwapData && input.swapCountIndexed === 0 && breakdown.depthScore < 0.25) {
    return "Underused";
  }

  if (input.hasIndexerSwapData && input.swapCountIndexed === 0 && breakdown.depthScore >= 0.25) {
    return "Underused";
  }

  if (input.hasIndexerSwapData && input.swapCountIndexed >= 12 && breakdown.imbalanceRatio < 0.22 && !experimental) {
    return "Strategic";
  }

  if (baseScore >= 78 && breakdown.imbalanceRatio < 0.25) return "Healthy";

  if (breakdown.imbalanceRatio >= 0.28) return "Imbalanced";

  if (breakdown.volumeScore < 0.35 && input.hasIndexerSwapData) return "Underused";

  if (baseScore < 55) return "DeprecateCandidate";

  return baseScore >= 68 ? "Healthy" : "Underused";
}

export function computePoolHealth(input: PoolHealthInput): PoolHealthResult {
  const fieldSources: PoolHealthFieldSource[] = [
    { field: "reserves", kind: "onchain", note: "getReserves o snapshot indexer" },
    { field: "feeTotalBps", kind: "onchain", note: "Indexer / API pools" },
    { field: "risk", kind: "onchain", note: "RiskManager poolPaused, maxSwapAmount, poolRiskCategory" },
    { field: "swapCount", kind: input.hasIndexerSwapData ? "indexer" : "unavailable", note: "Conteo de swaps por pool en indexer" },
  ];

  const { v0, v1 } = humanPair(input.reserve0, input.reserve1, input.token0Decimals, input.token1Decimals);

  const notes: string[] = [];
  if (v0 <= 0 || v1 <= 0) {
    const vis = labelVisual("Unknown");
    return {
      poolId: input.poolId,
      poolAddress: input.poolAddress,
      label: "Unknown",
      score: 0,
      breakdown: {
        imbalanceRatio: 1,
        depthScore: 0,
        volumeScore: 0,
        riskPenalty: 0,
        pausePenalty: 0,
        notes: ["Reserva cero o no leída"],
      },
      recommendation: vis.recommendation,
      criteria: [vis.explanation],
      fieldSources,
      riskSnapshot: {
        paused: input.paused,
        maxSwapAmount: input.maxSwapAmount.toString(),
        riskCategory: input.riskCategory,
      },
      feeTotalBps: input.feeTotalBps,
      reserve0: input.reserve0.toString(),
      reserve1: input.reserve1.toString(),
      token0Symbol: input.token0Symbol,
      token1Symbol: input.token1Symbol,
      token0Decimals: input.token0Decimals,
      token1Decimals: input.token1Decimals,
    };
  }

  const imbalanceRatio = valueImbalanceRatio(v0, v1);
  const depthScore = depthGeometricScore(v0, v1);

  let volumeScore = 0.5;
  if (input.hasIndexerSwapData) {
    volumeScore = Math.min(1, input.swapCountIndexed / 20);
    if (input.swapCountIndexed === 0) volumeScore = 0;
  } else {
    notes.push("Indexer sin datos de swaps por pool: volumen no verificado.");
  }

  let riskPenalty = input.riskCategory * 6;
  if (input.riskCategory >= 3) {
    riskPenalty += 10;
    notes.push("Categoría de riesgo alta/experimental.");
  }

  const pausePenalty = input.paused ? 80 : 0;
  if (input.paused) notes.push("Pool pausado en RiskManager.");

  if (input.maxSwapAmount === 0n) {
    riskPenalty += 15;
    notes.push("maxSwapAmount=0 (operación restringida).");
  }

  let score =
    100 -
    pausePenalty -
    riskPenalty -
    imbalanceRatio * 38 -
    (1 - depthScore) * 22 -
    (1 - volumeScore) * 18;

  if (imbalanceRatio > 0.35) notes.push("Desbalance nominal significativo (proxy).");
  if (depthScore < 0.2) notes.push("Profundidad geométrica baja.");

  score = Math.max(0, Math.min(100, Math.round(score)));

  const breakdown: PoolHealthBreakdown = {
    imbalanceRatio: Math.round(imbalanceRatio * 1000) / 1000,
    depthScore: Math.round(depthScore * 1000) / 1000,
    volumeScore: Math.round(volumeScore * 1000) / 1000,
    riskPenalty,
    pausePenalty,
    notes,
  };

  const label = pickLabel(input, breakdown, score);
  const vis = labelVisual(label);

  return {
    poolId: input.poolId,
    poolAddress: input.poolAddress,
    label,
    score,
    breakdown,
    recommendation: vis.recommendation,
    criteria: [vis.explanation, ...notes],
    fieldSources,
    riskSnapshot: {
      paused: input.paused,
      maxSwapAmount: input.maxSwapAmount.toString(),
      riskCategory: input.riskCategory,
    },
    feeTotalBps: input.feeTotalBps,
    reserve0: input.reserve0.toString(),
    reserve1: input.reserve1.toString(),
    token0Symbol: input.token0Symbol,
    token1Symbol: input.token1Symbol,
    token0Decimals: input.token0Decimals,
    token1Decimals: input.token1Decimals,
  };
}
