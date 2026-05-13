"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { LiquidityCampaign } from "@/lib/economics/policy-incentives";
import { Badge } from "@/components/ui/badge";

export function IncentivePolicyCard({ campaigns }: { campaigns: LiquidityCampaign[] }) {
  if (!campaigns.length) {
    return (
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Incentivos</CardTitle>
          <CardDescription>No hay campañas en el snapshot local o el arreglo está vacío.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-rx-muted">
          Política: no se activan incentivos de protocolo sin KPI verificables (ver <code className="font-mono">docs/INCENTIVES_POLICY.md</code>).
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-rx-line bg-rx-surface/50">
      <CardHeader>
        <CardTitle className="text-base">Campañas (muestra / política)</CardTitle>
        <CardDescription>Cada ítem debe mostrar objetivo medible; datos desde JSON de ejemplo o indexer futuro.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {campaigns.map((c) => (
          <div key={c.id} className="rounded-lg border border-rx-line px-3 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-rx-ink">{c.id}</span>
              <Badge variant="secondary">{c.status}</Badge>
              <span className="text-xs text-rx-muted">pool {c.targetPool}</span>
            </div>
            <p className="mt-1 text-xs text-rx-muted">
              KPI: TVL ≥ {c.targetTVL} · Volumen ≥ {c.targetVolume} · presupuesto {c.campaignBudget} {c.rewardToken}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
