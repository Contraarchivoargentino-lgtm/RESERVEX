"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import type { RouteQuote } from "@/lib/engines/router-engine";
import { feeSplitPercentDisplay, getFeeLane } from "@/lib/economics/policy-fees";

export function SwapImpactSimulator({
  slippageBps,
  mockQuote,
  onChainQuoted,
}: {
  slippageBps: number;
  mockQuote: RouteQuote | null | undefined;
  onChainQuoted: boolean;
}) {
  const lane = getFeeLane("stable_core");
  const split = lane ? feeSplitPercentDisplay(lane.fees) : null;
  const poolFee = mockQuote?.poolFeeBps;
  const protocolFee = mockQuote?.protocolFeeBps;
  const impact = mockQuote?.priceImpactBps;

  return (
    <Card className="border-white/10 bg-slate-950/40">
      <CardHeader className="space-y-1 pb-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          Simulador de impacto (swap)
          <DataSourceBadge kind="estimated" title="Fee split ejemplo lane stable_core; cotización real puede diferir." />
        </CardTitle>
        <CardDescription>Slippage configurado: {slippageBps / 100}%</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-xs text-slate-400">
        {onChainQuoted ? (
          <p>Cotización on-chain activa: fees por pool se resuelven en contrato; abajo un modelo de reparto referencia (política).</p>
        ) : (
          <p>Modo demo / sin router: valores desde motor de cotización local cuando existan.</p>
        )}
        {split && lane ? (
          <div className="rounded-lg border border-white/10 bg-slate-900/50 p-3 font-mono">
            <div className="mb-1 text-slate-300">Reparto aproximado fee total lane {lane.label}</div>
            <div>LP ~{split.lp}% · Treasury ~{split.treasury}% · Risk ~{split.risk}% · Growth ~{split.growth}%</div>
            <div className="mt-1 text-[10px] text-slate-500">Sobre volumen; ver fee manager desplegado para valores efectivos.</div>
          </div>
        ) : null}
        {mockQuote ? (
          <ul className="space-y-1 border-t border-white/5 pt-2">
            <li>Pool fee (modelo ruta): {poolFee ?? "—"} bps</li>
            <li>Protocol fee (modelo): {protocolFee ?? "—"} bps</li>
            <li>Impacto precio (modelo): {impact ?? "—"} bps</li>
          </ul>
        ) : onChainQuoted ? (
          <p className="text-slate-500">Impacto precio detallado: consultá explorador o simulación off-chain; aquí no inventamos histórico.</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
