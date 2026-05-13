"use client";

import type { ArbOpportunity } from "@/lib/engines/arbitrage-engine";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ArbitrageOpportunityTable({
  opportunities,
  selected,
  onSelect,
}: {
  opportunities: ArbOpportunity[];
  selected: ArbOpportunity | undefined;
  onSelect: (o: ArbOpportunity) => void;
}) {
  if (opportunities.length === 0) {
    return <p className="text-sm text-rx-muted">No hay divergencias de precio entre pools del mismo par por encima del umbral mínimo.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/10 bg-slate-950/80 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-3 py-2">Par</th>
            <th className="px-3 py-2">Comprar pool</th>
            <th className="px-3 py-2">Vender pool</th>
            <th className="px-3 py-2 tabular-nums">Spread bruto</th>
            <th className="px-3 py-2 tabular-nums">Fees (bps)</th>
            <th className="px-3 py-2 tabular-nums">Neto modelo (bps)</th>
            <th className="px-3 py-2">Riesgo</th>
          </tr>
        </thead>
        <tbody>
          {opportunities.map((o) => {
            const active = selected?.poolBuy === o.poolBuy && selected?.poolSell === o.poolSell;
            return (
              <tr
                key={`${o.poolBuy}-${o.poolSell}`}
                className={cn(
                  "cursor-pointer border-t border-white/5 transition-colors hover:bg-cyan-500/[0.06]",
                  active && "bg-cyan-500/10",
                )}
                onClick={() => onSelect(o)}
              >
                <td className="px-3 py-2 font-medium text-slate-100">{o.pair}</td>
                <td className="px-3 py-2 text-xs text-slate-400">{o.poolBuy}</td>
                <td className="px-3 py-2 text-xs text-slate-400">{o.poolSell}</td>
                <td className="px-3 py-2 tabular-nums text-cyan-200">{o.spreadBps}</td>
                <td className="px-3 py-2 tabular-nums text-slate-400">{o.feesBps}</td>
                <td className="px-3 py-2 tabular-nums text-slate-200">{o.netSpreadAfterCostsBps}</td>
                <td className="px-3 py-2">
                  <Badge variant="secondary">Cat. {o.risk}</Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
