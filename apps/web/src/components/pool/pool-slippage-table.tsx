"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { SLIPPAGE_FRACTIONS, slippageBpsForFractionIn } from "@/lib/pool-health/pool-health-utils";

export function PoolSlippageTable({
  reserve0,
  reserve1,
  feeTotalBps,
}: {
  reserve0: bigint;
  reserve1: bigint;
  feeTotalBps: number;
}) {
  return (
    <Card className="border-rx-line bg-rx-surface/50">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-base">Slippage estimado (token0 → token1)</CardTitle>
          <DataSourceBadge kind="estimated" title="CPMM constante; tamaño vs reserva0" />
        </div>
        <CardDescription>Snapshot actual; no incluye rutas multi-hop.</CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-[10px] uppercase text-rx-accent">
            <tr>
              <th className="py-2">Tamaño</th>
              <th className="py-2">Impacto (bps)</th>
            </tr>
          </thead>
          <tbody className="text-rx-muted">
            {SLIPPAGE_FRACTIONS.map((row) => (
              <tr key={row.id} className="border-t border-rx-line/60">
                <td className="py-2 text-rx-ink">{row.label}</td>
                <td className="py-2 font-mono">
                  {slippageBpsForFractionIn(reserve0, reserve1, feeTotalBps, row.fraction)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
