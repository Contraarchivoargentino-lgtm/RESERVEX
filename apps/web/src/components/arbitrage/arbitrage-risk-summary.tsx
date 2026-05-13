"use client";

import type { ArbOpportunity } from "@/lib/engines/arbitrage-engine";
import { Badge } from "@/components/ui/badge";

export function ArbitrageRiskSummary({ opportunity }: { opportunity: ArbOpportunity | undefined }) {
  if (!opportunity) return null;
  return (
    <div className="flex flex-wrap gap-2 text-xs text-slate-400">
      <Badge variant={opportunity.executableOnChain ? "riskA" : "riskX"}>
        {opportunity.executableOnChain ? "Ejecución on-chain (teórica)" : "Solo informativo"}
      </Badge>
      <span>Riesgo categoría {opportunity.risk}</span>
      {opportunity.notes ? <span className="max-w-prose text-slate-500">{opportunity.notes}</span> : null}
    </div>
  );
}
