"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArbitrageOpportunityTable } from "@/components/arbitrage/arbitrage-opportunity-table";
import { ArbitrageProfitBreakdown } from "@/components/arbitrage/arbitrage-profit-breakdown";
import { ArbitrageRiskSummary } from "@/components/arbitrage/arbitrage-risk-summary";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { DataSourceBadge } from "@/components/data-source-badge";
import type { ArbOpportunity } from "@/lib/engines/arbitrage-engine";
import { useState } from "react";
import { arbitrageKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

export default function AdminArbitragePage() {
  const [selected, setSelected] = useState<ArbOpportunity | undefined>(undefined);

  const q = useQuery({
    queryKey: arbitrageKeys.opportunitiesAdmin(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/arbitrage/opportunities");
      const j = await r.json();
      return {
        ...(j as Record<string, unknown>),
        opportunities: Array.isArray(j.opportunities) ? (j.opportunities as ArbOpportunity[]) : [],
        httpStatus: r.status,
        generatedAt: typeof j.generatedAt === "string" ? j.generatedAt : undefined,
      };
    },
    staleTime: STALE.arbitrageAdmin,
  });

  const opportunities = q.data?.opportunities ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Monitor de convergencia (arbitraje interno)</h1>
        <p className="text-sm text-rx-muted">Misma fuente que la app: motor sobre indexer cuando hay ≥2 pools; sin cifras fiat como métrica principal.</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <DataSourceBadge kind="indexer" title="Requiere datos indexados para modo no-mock" />
          <LastUpdatedLabel iso={q.data?.generatedAt} />
        </div>
      </div>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Oportunidades ({opportunities.length})</CardTitle>
          {q.data && "source" in q.data && typeof q.data.source === "string" ? (
            <p className="text-xs text-rx-muted">Fuente: {q.data.source}</p>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {q.data && (q.data.httpStatus ?? 0) >= 400 ? (
            <p className="text-rx-muted">Indexer o permisos insuficientes (HTTP {q.data?.httpStatus}).</p>
          ) : (
            <>
              <ArbitrageOpportunityTable opportunities={opportunities} selected={selected} onSelect={setSelected} />
              <div className="grid gap-4 lg:grid-cols-2">
                <ArbitrageProfitBreakdown opportunity={selected} />
                <div className="rounded-xl border border-rx-line bg-rx-surface/30 p-4 text-xs text-rx-muted">
                  <p className="font-medium text-rx-ink">Notas operador</p>
                  <p className="mt-2 leading-relaxed">
                    Priorizar rutas donde ambos pools tengan límites de riesgo y pausa conocidos (ver panel Riesgo). El ejecutor on-chain y
                    parámetros de minProfit deben alinearse al contrato desplegado antes de firmar.
                  </p>
                </div>
              </div>
              <ArbitrageRiskSummary opportunity={selected} />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
