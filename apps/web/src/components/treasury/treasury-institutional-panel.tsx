"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useReserveXTreasuryBalances } from "@/hooks/use-reservex-treasury-balances";
import { DataSourceBadge } from "@/components/data-source-badge";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { EmptyState } from "@/components/operational/empty-state";
import { treasuryKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

type TreasuryApi = {
  source?: string;
  indexedAt?: string;
  treasuryEvents?: unknown[];
  error?: string;
};

export function TreasuryInstitutionalPanel() {
  const { balances, canUseContracts } = useReserveXTreasuryBalances();
  const nonzero = balances.filter((b) => b.amount !== "0").length;

  const tq = useQuery({
    queryKey: treasuryKeys.panel(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/treasury");
      const j = (await r.json()) as TreasuryApi;
      return { ...j, httpStatus: r.status };
    },
    staleTime: STALE.treasury,
  });

  const evCount = Array.isArray(tq.data?.treasuryEvents) ? tq.data!.treasuryEvents!.length : 0;

  return (
    <Card className="border-rx-line bg-rx-surface/40">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          Estado tesorería (snapshot)
          <DataSourceBadge kind="onchain" title="Balances: balanceOfFund; flujos: indexer si está disponible" />
        </CardTitle>
        <CardDescription>Vista institucional sin USD: átomos on-chain y conteo de eventos indexados.</CardDescription>
        <LastUpdatedLabel iso={tq.data?.indexedAt} />
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-rx-muted">
        <div className="flex flex-wrap gap-3 text-xs">
          <span>Pares balance leídos &gt; 0: {canUseContracts ? nonzero : "—"}</span>
          <span>
            API tesorería:{" "}
            {tq.data?.httpStatus === 503 ? "sin indexer (no mock)" : tq.data?.source ?? (tq.isLoading ? "…" : "—")}
          </span>
          <span>Eventos treasury en snapshot: {evCount}</span>
        </div>
        {!canUseContracts ? (
          <EmptyState title="Sin contrato treasury en el cliente">
            Igual que arriba: la grilla principal requiere deployment activo en env.
          </EmptyState>
        ) : null}
        {tq.data?.httpStatus === 503 ? (
          <p className="text-[11px] text-amber-200/90">
            /api/treasury requiere indexer cuando los mocks están desactivados. Los balances on-chain de la columna izquierda siguen siendo
            válidos si el contrato responde.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
