"use client";

import type { RiskRow } from "@/components/risk/pool-risk-table";
import { Badge } from "@/components/ui/badge";

export function RiskAlertPanel({ rows }: { rows: RiskRow[] }) {
  const paused = rows.filter((r) => r.paused);
  const zeroMax = rows.filter((r) => !r.paused && r.maxSwapAmount === "0");

  if (paused.length === 0 && zeroMax.length === 0) {
    return (
      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-100">
        Sin pausas de pool reportadas por el RiskManager en esta lectura.
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-amber-500/25 bg-amber-500/5 px-3 py-3 text-xs text-amber-50">
      {paused.length > 0 ? (
        <div>
          <Badge variant="riskX" className="mb-1">
            Circuit breaker / pausa
          </Badge>
          <p>Pools con swaps pausados on-chain: {paused.map((p) => p.poolId).join(", ")}</p>
        </div>
      ) : null}
      {zeroMax.length > 0 ? (
        <div>
          <Badge variant="secondary" className="mb-1">
            maxSwap en cero
          </Badge>
          <p>Pools sin tope de swap &gt;0 reportado: {zeroMax.map((p) => p.poolId).join(", ")}</p>
        </div>
      ) : null}
    </div>
  );
}
