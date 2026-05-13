import { formatUnits } from "viem";

const BPS = 10_000n;

/** Par humano legible (para ratio de valor aproximado en stable-style). */
export function humanPair(reserve0: bigint, reserve1: bigint, d0: number, d1: number) {
  const v0 = Number(formatUnits(reserve0, d0));
  const v1 = Number(formatUnits(reserve1, d1));
  return { v0, v1 };
}

/**
 * Desbalance de “notional” 0..1: 0 = mitad-mitad en suma, 1 = todo de un lado.
 * Con tokens distintos es proxy; documentado como estimado.
 */
export function valueImbalanceRatio(v0: number, v1: number): number {
  if (!Number.isFinite(v0) || !Number.isFinite(v1)) return 1;
  const t = v0 + v1;
  if (t <= 0) return 1;
  return Math.abs(v0 / t - 0.5) * 2;
}

/** Profundidad logarítmica normalizada ~0..1 (mayor = más liquidez). */
export function depthGeometricScore(v0: number, v1: number): number {
  if (!Number.isFinite(v0) || !Number.isFinite(v1) || v0 <= 0 || v1 <= 0) return 0;
  const g = Math.sqrt(v0 * v1);
  return Math.min(1, Math.log10(1 + g) / 6);
}

function amountOutCpmm(amountIn: bigint, reserveIn: bigint, reserveOut: bigint, feeBps: number): bigint {
  if (amountIn <= 0n || reserveIn <= 0n || reserveOut <= 0n) return 0n;
  const fee = BigInt(feeBps);
  const amountInWithFee = (amountIn * (BPS - fee)) / BPS;
  const num = amountInWithFee * reserveOut;
  const den = reserveIn + amountInWithFee;
  if (den <= 0n) return 0n;
  return num / den;
}

/**
 * Impacto de precio en bps para un trade token0→token1, tamaño `fractionOfReserve0` (0..1) de la reserva token0.
 */
export function slippageBpsForFractionIn(
  reserve0: bigint,
  reserve1: bigint,
  feeBps: number,
  fractionOfReserve0: number,
): number {
  if (reserve0 <= 0n || reserve1 <= 0n || fractionOfReserve0 <= 0) return 0;
  const amountIn = (reserve0 * BigInt(Math.max(1, Math.round(fractionOfReserve0 * 10_000)))) / 10_000n;
  if (amountIn <= 0n) return 0;
  const out = amountOutCpmm(amountIn, reserve0, reserve1, feeBps);
  const spot = (reserve1 * amountIn) / reserve0;
  if (spot <= 0n) return 0;
  const diff = spot - out;
  if (diff <= 0n) return 0;
  return Number((diff * 10_000n) / spot);
}

export const SLIPPAGE_FRACTIONS = [
  { id: "small", label: "Pequeño (~0.1% reserva0)", fraction: 0.001 },
  { id: "medium", label: "Medio (~1% reserva0)", fraction: 0.01 },
  { id: "large", label: "Grande (~5% reserva0)", fraction: 0.05 },
] as const;
