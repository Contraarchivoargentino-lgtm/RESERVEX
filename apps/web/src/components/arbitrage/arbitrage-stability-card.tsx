"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";

export function ArbitrageStabilityCard({
  source,
  disclaimer,
  generatedAt,
  indexerBlock,
  children,
}: {
  source: string;
  disclaimer: string;
  generatedAt?: string;
  indexerBlock?: string | number | null;
  children: React.ReactNode;
}) {
  const isMockLike = source.includes("mock") || source.includes("fallback");

  return (
    <Card className="border-white/10 bg-slate-900/30">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-lg">Convergencia de precios entre pools</CardTitle>
          <DataSourceBadge
            kind={isMockLike ? "unavailable" : "indexer"}
            title={isMockLike ? "Datos de demostración o degradados" : "Reservas desde indexer/cadena indexada"}
          />
        </div>
        <CardDescription>
          Esta vista prioriza señales de desalineación entre pools del mismo par como mecanismo de rebalanceo vía arbitraje
          honesto. {disclaimer}
        </CardDescription>
        <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
          <span>Fuente motor: {source}</span>
          {indexerBlock != null ? <span>Bloque indexer (ref.): {String(indexerBlock)}</span> : null}
          <LastUpdatedLabel iso={generatedAt} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}
