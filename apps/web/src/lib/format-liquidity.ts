import { formatUnits } from "viem";

function compactNum(s: string): string {
  const n = Number(s);
  if (!Number.isFinite(n)) return s;
  if (n === 0) return "0";
  if (Math.abs(n) >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(2)}k`;
  if (Math.abs(n) >= 1) return n.toLocaleString("es-AR", { maximumFractionDigits: 2 });
  return n.toPrecision(4);
}

/** Reservas r0/r1 legibles para tabla de pools. */
export function formatPoolReservesDisplay(
  reserve0: string,
  reserve1: string,
  decimals0: number,
  decimals1: number,
  sym0: string,
  sym1: string,
): string {
  try {
    const a = formatUnits(BigInt(reserve0 || "0"), decimals0);
    const b = formatUnits(BigInt(reserve1 || "0"), decimals1);
    return `${compactNum(a)} ${sym0} · ${compactNum(b)} ${sym1}`;
  } catch {
    return "—";
  }
}
