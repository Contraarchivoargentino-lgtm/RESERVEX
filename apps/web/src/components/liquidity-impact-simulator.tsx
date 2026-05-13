"use client";

import { useMemo } from "react";
import { parseUnits, formatUnits } from "viem";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";

export function LiquidityImpactSimulator({
  reserve0,
  reserve1,
  amount0Human,
  amount1Human,
  decimals0,
  decimals1,
  symbol0,
  symbol1,
}: {
  reserve0: string;
  reserve1: string;
  amount0Human: string;
  amount1Human: string;
  decimals0: number;
  decimals1: number;
  symbol0: string;
  symbol1: string;
}) {
  const analysis = useMemo(() => {
    try {
      const r0 = BigInt(reserve0 || "0");
      const r1 = BigInt(reserve1 || "0");
      if (r0 <= 0n || r1 <= 0n) return { ok: false as const, reason: "Sin reservas legibles" };
      const a0 = parseUnits(amount0Human || "0", decimals0);
      const a1 = parseUnits(amount1Human || "0", decimals1);
      const ideal1 = (a0 * r1) / r0;
      if (a0 === 0n && a1 === 0n) return { ok: false as const, reason: "Montos cero" };
      const driftBps =
        a0 > 0n && ideal1 > 0n
          ? Number((BigInt(10_000) * (a1 > ideal1 ? a1 - ideal1 : ideal1 - a1)) / ideal1)
          : 0;
      return {
        ok: true as const,
        driftBps,
        note:
          driftBps > 50
            ? "Proporción alejada del ratio de reservas: posible donación al pool o revert al mint."
            : "Cerca del ratio spot para liquidez simple (modelo CP sin fees de mint explícitos).",
      };
    } catch {
      return { ok: false as const, reason: "Entrada inválida" };
    }
  }, [reserve0, reserve1, amount0Human, amount1Human, decimals0, decimals1]);

  return (
    <Card className="border-white/10 bg-slate-950/40">
      <CardHeader className="pb-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          Simulador de proporción (add liquidity)
          <DataSourceBadge kind="estimated" title="Compara montos con ratio reserva; no simula curva completa con fees." />
        </CardTitle>
        <CardDescription>
          Pool {symbol0}/{symbol1} · reservas actuales {formatUnits(BigInt(reserve0 || "0"), decimals0)} /{" "}
          {formatUnits(BigInt(reserve1 || "0"), decimals1)}
        </CardDescription>
      </CardHeader>
      <CardContent className="text-xs text-slate-400">
        {!analysis.ok ? (
          <p>{analysis.reason}</p>
        ) : (
          <>
            <p>Desviación vs. ratio esperado de token1 (bps, modelo): ~{analysis.driftBps}</p>
            <p className="mt-2 text-slate-500">{analysis.note}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
