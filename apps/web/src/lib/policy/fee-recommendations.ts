import { getFeeLane, type ProductFeeLane } from "@/lib/economics/policy-fees";
import type { PoolHealthLabel } from "@/lib/pool-health";
import { valueImbalanceRatio, humanPair } from "@/lib/pool-health/pool-health-utils";

export type FeeRecommendation = {
  currentFeeBps: number;
  recommendedFeeBps: number;
  reason: string;
  expectedEffect: string;
  riskWarning: string | null;
  source: "policy" | "estimated";
};

const LANE_BY_CAT: ProductFeeLane[] = ["stable_core", "blue_chip", "experimental", "experimental"];

function laneForCategory(cat: number): ProductFeeLane {
  return LANE_BY_CAT[Math.min(Math.max(cat, 0), 3)] ?? "stable_core";
}

/**
 * Recomendación de fee total (bps) — solo UI. No escribe contratos.
 */
export function recommendDynamicFee(input: {
  feeTotalBps: number;
  riskCategory: number;
  reserve0: bigint;
  reserve1: bigint;
  token0Decimals: number;
  token1Decimals: number;
  healthLabel: PoolHealthLabel;
  arbitragePressureBps?: number;
}): FeeRecommendation {
  const lane = getFeeLane(laneForCategory(input.riskCategory));
  const baseline = lane?.fees.totalBps ?? input.feeTotalBps;
  let recommended = Math.max(input.feeTotalBps, baseline);

  const { v0, v1 } = humanPair(input.reserve0, input.reserve1, input.token0Decimals, input.token1Decimals);
  const imb = valueImbalanceRatio(v0, v1);

  const reasons: string[] = [];
  let riskWarning: string | null = null;

  if (imb > 0.38) {
    recommended = Math.min(10_000, Math.max(recommended, input.feeTotalBps + Math.round(imb * 20)));
    reasons.push("Pool desbalanceado: se sugiere fee mayor en operaciones que agravan el desbalance (solo como guía).");
    riskWarning = "Ajuste fuerte puede reducir volumen; validar con datos de mercado.";
  }

  if (input.healthLabel === "Underused" || input.healthLabel === "DeprecateCandidate") {
    recommended = Math.min(recommended, Math.max(5, input.feeTotalBps));
    reasons.push("Baja utilización: no subir fee agresivamente; revisar utilidad del par.");
  }

  if (input.healthLabel === "Strategic" || input.healthLabel === "Healthy") {
    recommended = Math.min(recommended, Math.max(baseline, input.feeTotalBps));
    reasons.push("Pool estable y líquido: fee cercano a la lane de producto suele ser adecuado.");
  }

  if (input.riskCategory >= 3) {
    recommended = Math.min(10_000, Math.max(recommended, baseline + 8));
    reasons.push("Categoría experimental: política pide fee más alto y sin subsidio implícito.");
  }

  if (input.arbitragePressureBps != null && input.arbitragePressureBps > 15) {
    reasons.push("Presión de arbitraje detectada (spread/indexer): monitorear convergencia antes de subir fee.");
  }

  if (reasons.length === 0) {
    reasons.push("Sin señales fuertes de ajuste; mantener fee actual o benchmark de lane.");
  }

  const delta = recommended - input.feeTotalBps;
  const expectedEffect =
    delta === 0
      ? "Sin cambio sugerido en el modelo lite."
      : delta > 0
        ? `Modelo lite: +${delta} bps podría desincentivar trades que empeoran desbalance (estimado).`
        : `Modelo lite: ${delta} bps podría favorecer más volumen (estimado).`;

  return {
    currentFeeBps: input.feeTotalBps,
    recommendedFeeBps: recommended,
    reason: reasons.join(" "),
    expectedEffect,
    riskWarning,
    source: "estimated",
  };
}
