"use client";

import type { ArbOpportunity } from "@/lib/engines/arbitrage-engine";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";

export function RebalanceImpactCard({ opportunity }: { opportunity: ArbOpportunity | undefined }) {
  return (
    <Card className="border-white/10 bg-slate-950/40">
      <CardHeader className="pb-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          Efecto esperado sobre el sistema
          <DataSourceBadge kind="documented" title="Narrativa operativa; no es resultado simulado on-chain en esta pantalla." />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs leading-relaxed text-slate-400">
        <p>
          Cuando dos pools del mismo par cotizan distinto, el arbitraje competitivo tiende a empujar reservas hacia una relación de precios
          más alineada entre ambos. En ReserveX esto favorece la estabilidad de liquidez y reduce desbalances persistentes, siempre sujeto a
          fees, límites de riesgo y profundidad real.
        </p>
        {opportunity ? (
          <p className="font-mono text-[11px] text-slate-500">
            Par {opportunity.pair}: comprar liquidez barata en {opportunity.poolBuy} y vender cara en {opportunity.poolSell} (lectura
            indexada/modelo).
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
