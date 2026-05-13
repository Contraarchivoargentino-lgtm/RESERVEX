"use client";

import type { ArbOpportunity } from "@/lib/engines/arbitrage-engine";
import { ILLUSTRATIVE_ARB_COST_DRAG_BPS } from "@/lib/engines/arbitrage-engine";
import { DataSourceBadge } from "@/components/data-source-badge";

export function ArbitrageProfitBreakdown({ opportunity }: { opportunity: ArbOpportunity | undefined }) {
  if (!opportunity) {
    return <p className="text-xs text-rx-muted">Seleccioná una fila para ver el desglose.</p>;
  }

  const afterFees = opportunity.spreadBps - opportunity.feesBps;

  return (
    <div className="space-y-3 rounded-xl border border-white/10 bg-slate-950/40 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-slate-100">Desglose (bps)</span>
        <DataSourceBadge kind="estimated" title="Modelo lite sobre reservas; no incluye ejecución real ni MEV." />
      </div>
      <ul className="space-y-2 text-xs text-slate-300">
        <li className="flex justify-between gap-2 border-b border-white/5 py-1">
          <span>Spread bruto estimado</span>
          <span className="tabular-nums text-slate-100">{opportunity.spreadBps}</span>
        </li>
        <li className="flex justify-between gap-2 border-b border-white/5 py-1">
          <span>Fees acumulados (pools + buffer modelo)</span>
          <span className="tabular-nums">−{opportunity.feesBps}</span>
        </li>
        <li className="flex justify-between gap-2 border-b border-white/5 py-1">
          <span>Tras fees (no gas)</span>
          <span className="tabular-nums">{afterFees}</span>
        </li>
        <li className="flex justify-between gap-2 border-b border-white/5 py-1">
          <span>Arrastre ilustrativo (gas/slippage,{` ${ILLUSTRATIVE_ARB_COST_DRAG_BPS}`} bps)</span>
          <span className="tabular-nums">−{ILLUSTRATIVE_ARB_COST_DRAG_BPS}</span>
        </li>
        <li className="flex justify-between gap-2 py-1 font-medium text-cyan-100">
          <span>Spread neto modelo</span>
          <span className="tabular-nums">{opportunity.netSpreadAfterCostsBps} bps</span>
        </li>
      </ul>
      <p className="text-[11px] leading-relaxed text-amber-200/90">
        Gas nativo y slippage real no están verificados en esta vista. No hay promesa de ganancia en moneda fiat.
      </p>
    </div>
  );
}
