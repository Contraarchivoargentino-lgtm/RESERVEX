/**
 * Política de fees por *lane* de producto. Los valores son compatibles con `ReserveXFeeManager.PoolFees`:
 * lpBps + treasuryBps + riskBps + growthBps === totalBps (cada uno sobre volumen del swap).
 */

export type PoolFeesBps = {
  totalBps: number;
  lpBps: number;
  treasuryBps: number;
  riskBps: number;
  growthBps: number;
};

/** Alineado a `PoolFeeClass` en Solidity + lane de producto “Fiat Token Future” (mapea a Ecosystem on-chain). */
export type ProductFeeLane = "stable_core" | "blue_chip" | "experimental" | "fiat_token_future";

export type FeeLaneMeta = {
  lane: ProductFeeLane;
  label: string;
  /** Enum `PoolFeeClass` en contrato. */
  poolFeeClass: "StableCore" | "BlueChip" | "Ecosystem" | "Experimental";
  fees: PoolFeesBps;
  notes: string;
};

export const FEE_LANES: FeeLaneMeta[] = [
  {
    lane: "stable_core",
    label: "Stable Core",
    poolFeeClass: "StableCore",
    fees: { totalBps: 10, lpBps: 7, treasuryBps: 1, riskBps: 1, growthBps: 1 },
    notes: "Fee total bajo; mayor participación LP. Elegible para incentivos de tesorería acotados (con KPI).",
  },
  {
    lane: "blue_chip",
    label: "Blue Chip",
    poolFeeClass: "BlueChip",
    fees: { totalBps: 14, lpBps: 9, treasuryBps: 2, riskBps: 2, growthBps: 1 },
    notes: "Fee intermedio; más carga a tesorería y riesgo para bluechips auditados.",
  },
  {
    lane: "experimental",
    label: "Experimental",
    poolFeeClass: "Experimental",
    fees: { totalBps: 28, lpBps: 16, treasuryBps: 6, riskBps: 4, growthBps: 2 },
    notes: "Fee mayor. Sin subsidio tesorería por defecto; incentivos deben venir de sponsor externo.",
  },
  {
    lane: "fiat_token_future",
    label: "Fiat Token Future",
    poolFeeClass: "Ecosystem",
    fees: { totalBps: 18, lpBps: 11, treasuryBps: 3, riskBps: 3, growthBps: 1 },
    notes: "Lane de producto regulado futuro: on-chain usa `PoolFeeClass.Ecosystem`; política y compliance documental.",
  },
];

export function getFeeLane(lane: ProductFeeLane): FeeLaneMeta | undefined {
  return FEE_LANES.find((x) => x.lane === lane);
}

/** Valida reglas del FeeManager: cada componente ≤10000 y suma de partes = total. */
export function validatePoolFeesBps(f: PoolFeesBps): { ok: true } | { ok: false; message: string } {
  const max = 10_000;
  if (f.totalBps > max) return { ok: false, message: `totalBps (${f.totalBps}) no puede superar ${max}` };
  for (const k of ["lpBps", "treasuryBps", "riskBps", "growthBps"] as const) {
    if (f[k] > max) return { ok: false, message: `${k} fuera de rango` };
  }
  const sum = f.lpBps + f.treasuryBps + f.riskBps + f.growthBps;
  if (sum !== f.totalBps) {
    return { ok: false, message: `lp+treasury+risk+growth (${sum}) debe igualar totalBps (${f.totalBps})` };
  }
  return { ok: true };
}

/**
 * Partes del fee sobre `amountIn` (misma semántica que en cadena: cada bps sobre el volumen).
 */
export function allocateSwapFeeComponents(amountIn: bigint, fees: PoolFeesBps) {
  const BPS = 10_000n;
  return {
    lp: (amountIn * BigInt(fees.lpBps)) / BPS,
    treasury: (amountIn * BigInt(fees.treasuryBps)) / BPS,
    risk: (amountIn * BigInt(fees.riskBps)) / BPS,
    growth: (amountIn * BigInt(fees.growthBps)) / BPS,
    total: (amountIn * BigInt(fees.totalBps)) / BPS,
  };
}

/** Porcentaje del fee total que va a cada bucket (solo para copy UI; el contrato usa bps sobre volumen). */
export function feeSplitPercentDisplay(fees: PoolFeesBps) {
  if (fees.totalBps <= 0) return { lp: 0, treasury: 0, risk: 0, growth: 0 };
  return {
    lp: Math.round((100 * fees.lpBps) / fees.totalBps),
    treasury: Math.round((100 * fees.treasuryBps) / fees.totalBps),
    risk: Math.round((100 * fees.riskBps) / fees.totalBps),
    growth: Math.round((100 * fees.growthBps) / fees.totalBps),
  };
}
