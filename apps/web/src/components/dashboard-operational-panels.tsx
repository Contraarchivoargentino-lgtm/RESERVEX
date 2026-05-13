"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { formatUnits } from "viem";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReserveXPools } from "@/hooks/use-reservex-pools";
import { DataSourceBadge } from "@/components/data-source-badge";
import { EmptyState } from "@/components/operational/empty-state";
import { RefreshControl } from "@/components/operational/refresh-control";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { SectionErrorBoundary } from "@/components/operational/section-error-boundary";
import { ChartSkeleton } from "@/components/charts/chart-skeleton";
import { analyticsKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

const DashboardReservesBarChart = dynamic(
  () => import("@/components/charts/dashboard-reserves-bar-chart").then((m) => m.DashboardReservesBarChart),
  { ssr: false, loading: () => <ChartSkeleton className="h-full min-h-[12rem]" /> },
);

type AnalyticsPayload = {
  generatedAt?: string;
  activityFeed?: { txHash: string; type: string; ts: string }[];
  activitySource?: string;
  dataSources?: { headlineMetrics?: string; poolRows?: string; activity?: string };
};

export function DashboardOperationalPanels() {
  const qc = useQueryClient();
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: analyticsKeys.snapshot(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/analytics");
      return (await r.json()) as AnalyticsPayload;
    },
    staleTime: STALE.analytics,
  });

  const { pools, canUseContracts, isHydrating, isLoading: poolsLoading } = useReserveXPools();

  const barData = useMemo(
    () =>
      pools
        .filter((p): p is (typeof p & { source: "contract" }) => p.source === "contract")
        .map((p) => {
          const label = `${p.token0.symbol}/${p.token1.symbol}`;
          const v = Number(formatUnits(BigInt(p.reserve0), p.token0.decimals));
          return { name: label, reservaToken0: v };
        }),
    [pools],
  );

  const refreshing = analyticsLoading || poolsLoading || isHydrating;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-rx-line bg-rx-surface/40">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Reservas por pool (snapshot)</CardTitle>
              <DataSourceBadge
                kind={canUseContracts ? "onchain" : "unavailable"}
                title="Valor = reserva token0 legible; no es TVL en USD."
              />
            </div>
            <p className="text-xs text-rx-muted">Recharts solo con lecturas verificables del contrato; si no hay pools, estado vacío.</p>
            <LastUpdatedLabel iso={analytics?.generatedAt} />
          </div>
          <RefreshControl
            label="Refresh"
            loading={refreshing}
            onRefresh={() => {
              void qc.invalidateQueries({ queryKey: analyticsKeys.snapshot() });
            }}
          />
        </CardHeader>
        <CardContent className="h-72">
          <SectionErrorBoundary>
            {barData.length === 0 ? (
              <EmptyState title="Sin datos on-chain para graficar">
                Necesitá deployment activo y pools con lectura <code className="font-mono text-rx-accent">getReserves</code>. En modo demo sin
                contratos no inventamos barras.
              </EmptyState>
            ) : (
              <DashboardReservesBarChart data={barData} />
            )}
          </SectionErrorBoundary>
        </CardContent>
      </Card>

      <Card className="border-rx-line bg-rx-surface/40">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-base">Actividad reciente</CardTitle>
            <DataSourceBadge kind="indexer" health="warn" title="Requiere indexer con feed expuesto a la API" />
          </div>
          <p className="text-xs text-rx-muted">Fuente declarada: {analytics?.dataSources?.activity ?? "—"}</p>
        </CardHeader>
        <CardContent>
          {analytics?.activityFeed && analytics.activityFeed.length > 0 ? (
            <ul className="space-y-2 text-sm text-rx-ink">
              {analytics.activityFeed.map((row) => (
                <li key={row.txHash} className="flex justify-between gap-2 border-b border-rx-line/50 py-2 font-mono text-xs">
                  <span>{row.type}</span>
                  <span className="text-rx-muted">{row.ts}</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Sin feed de actividad verificable">
              El indexer aún no expone fila temporal a <code className="font-mono text-rx-accent">/api/analytics</code>. No mostramos historial
              simulado como si fuera on-chain.
            </EmptyState>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
