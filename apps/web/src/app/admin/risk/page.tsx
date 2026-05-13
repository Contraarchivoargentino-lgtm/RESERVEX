"use client";

import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { RefreshControl } from "@/components/operational/refresh-control";
import { PoolRiskTable, type RiskRow } from "@/components/risk/pool-risk-table";
import { RiskAlertPanel } from "@/components/risk/risk-alert-panel";
import type { PoolHealthResult } from "@/lib/pool-health";
import { poolKeys, riskKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

type RiskApi = {
  source?: string;
  generatedAt?: string;
  pools?: RiskRow[];
  tokens?: { symbol: string; address: string; allowed: boolean }[];
  message?: string;
  error?: string;
  httpStatus?: number;
};

export default function AdminRiskPage() {
  const qc = useQueryClient();
  const riskQ = useQuery({
    queryKey: riskKeys.snapshotAdmin(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/risk");
      const j = (await r.json()) as RiskApi;
      return { ...j, httpStatus: r.status };
    },
    staleTime: STALE.riskAdmin,
  });

  const healthQ = useQuery({
    queryKey: poolKeys.health(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/pool-health");
      if (!r.ok) return { pools: [] as PoolHealthResult[] };
      return (await r.json()) as { pools: PoolHealthResult[] };
    },
    staleTime: STALE.poolHealth,
  });

  const healthByPoolId = useMemo(() => {
    const m = new Map<string, PoolHealthResult>();
    for (const h of healthQ.data?.pools ?? []) m.set(h.poolId, h);
    return m;
  }, [healthQ.data?.pools]);

  const rows = riskQ.data?.pools ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-rx-ink">Riesgo (admin)</h1>
          <p className="text-sm text-rx-muted">Misma fuente on-chain que la app; vista densa para operadores.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <DataSourceBadge kind={riskQ.data?.source === "mock" ? "unavailable" : "onchain"} />
            <LastUpdatedLabel iso={riskQ.data?.generatedAt} />
          </div>
        </div>
        <RefreshControl
          label="Refresh"
          loading={riskQ.isFetching || healthQ.isFetching}
          onRefresh={() => {
            void qc.invalidateQueries({ queryKey: riskKeys.snapshotAdmin() });
            void qc.invalidateQueries({ queryKey: poolKeys.health() });
          }}
        />
      </div>

      {(riskQ.data?.httpStatus ?? 0) >= 400 ? (
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-base">Fallo de lectura</CardTitle>
            <CardDescription>{riskQ.data?.message ?? riskQ.data?.error}</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      <RiskAlertPanel rows={rows} />

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Matriz pools</CardTitle>
        </CardHeader>
        <CardContent>
          <PoolRiskTable rows={rows} healthByPoolId={healthByPoolId} />
        </CardContent>
      </Card>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Tokens</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto text-sm">
          <table className="w-full text-left">
            <thead className="text-xs text-rx-accent">
              <tr>
                <th className="py-2">Símbolo</th>
                <th className="py-2">allowed</th>
                <th className="py-2">address</th>
              </tr>
            </thead>
            <tbody className="text-rx-muted">
              {(riskQ.data?.tokens ?? []).map((t) => (
                <tr key={t.symbol} className="border-t border-rx-line">
                  <td className="py-2">{t.symbol}</td>
                  <td className="py-2">{t.allowed ? "true" : "false"}</td>
                  <td className="py-2 font-mono text-xs">{t.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
