"use client";

import type { PoolHealthResult } from "@/lib/pool-health";
import { Badge } from "@/components/ui/badge";
import { PoolPauseBadge } from "@/components/protocol-defense/pool-pause-badge";
import { cn } from "@/lib/utils";

export type RiskRow = {
  poolId: string;
  poolAddress: string;
  paused: boolean;
  maxSwapAmount: string;
  riskCategory: number;
};

const catVariant = (n: number) => {
  switch (n) {
    case 0:
      return "riskA";
    case 1:
      return "riskB";
    case 2:
      return "riskC";
    case 3:
      return "riskD";
    default:
      return "riskX";
  }
};

export function PoolRiskTable({
  rows,
  healthByPoolId,
}: {
  rows: RiskRow[];
  healthByPoolId: Map<string, PoolHealthResult>;
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-rx-muted">No hay filas de pools desde el API de riesgo.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/10 bg-slate-950/80 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-3 py-2">Pool</th>
            <th className="px-3 py-2">Pausa</th>
            <th className="px-3 py-2">maxSwap</th>
            <th className="px-3 py-2">Cat. riesgo</th>
            <th className="px-3 py-2">Salud</th>
            <th className="px-3 py-2">Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const h = healthByPoolId.get(r.poolId);
            return (
              <tr key={r.poolId} className="border-t border-white/5">
                <td className="px-3 py-2">
                  <div className="font-medium text-slate-100">{r.poolId}</div>
                  {r.poolAddress ? <div className="font-mono text-[10px] text-slate-500">{r.poolAddress}</div> : null}
                </td>
                <td className="px-3 py-2">
                  <PoolPauseBadge paused={r.paused} />
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums text-slate-300">{r.maxSwapAmount}</td>
                <td className="px-3 py-2">
                  <Badge variant={catVariant(r.riskCategory)}>{r.riskCategory}</Badge>
                </td>
                <td className={cn("px-3 py-2 text-xs", h ? "text-slate-200" : "text-slate-500")}>{h?.label ?? "—"}</td>
                <td className="px-3 py-2 tabular-nums text-slate-300">{h?.score ?? "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
