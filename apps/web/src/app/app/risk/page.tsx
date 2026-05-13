"use client";

import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataSourceBadge } from "@/components/data-source-badge";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { RefreshControl } from "@/components/operational/refresh-control";
import { poolKeys, riskKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";
import { PoolRiskTable, type RiskRow } from "@/components/risk/pool-risk-table";
import { RiskAlertPanel } from "@/components/risk/risk-alert-panel";
import type { PoolHealthResult } from "@/lib/pool-health";

type RiskApi = {
  source?: string;
  generatedAt?: string;
  rpcAvailable?: boolean;
  disclaimer?: string;
  pools?: RiskRow[];
  tokens?: { symbol: string; address: string; allowed: boolean }[];
  error?: string;
  message?: string;
  httpStatus?: number;
};

export default function RiskPage() {
  const qc = useQueryClient();
  const riskQ = useQuery({
    queryKey: riskKeys.snapshot(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/risk");
      const j = (await r.json()) as RiskApi;
      return { ...j, httpStatus: r.status };
    },
    staleTime: STALE.risk,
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
  const tokens = riskQ.data?.tokens ?? [];
  const isMock = riskQ.data?.source === "mock";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-50">Riesgo institucional</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Matriz on-chain vía RiskManager (pausa, categoría, max swap) más salud operativa desde pool-health.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <DataSourceBadge kind={isMock ? "unavailable" : "onchain"} title={isMock ? "Mock permitido en dev" : "Lecturas view del contrato"} />
            <LastUpdatedLabel iso={riskQ.data?.generatedAt} />
          </div>
        </div>
        <RefreshControl
          label="Actualizar"
          loading={riskQ.isFetching || healthQ.isFetching}
          onRefresh={() => {
            void qc.invalidateQueries({ queryKey: riskKeys.snapshot() });
            void qc.invalidateQueries({ queryKey: poolKeys.health() });
          }}
        />
      </div>

      {isMock ? (
        <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs text-amber-100">
          {riskQ.data?.disclaimer ?? "Modo mock activo."}
        </p>
      ) : null}

      {riskQ.data && (riskQ.data.httpStatus ?? 0) >= 400 ? (
        <Card>
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>{riskQ.data.message ?? riskQ.data.error}</CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      <RiskAlertPanel rows={rows} />

      <Card>
        <CardHeader>
          <CardTitle>Pools</CardTitle>
          <CardDescription>Riesgo + salud por poolId del deployment.</CardDescription>
        </CardHeader>
        <CardContent>
          <PoolRiskTable rows={rows} healthByPoolId={healthByPoolId} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tokens (allowlist)</CardTitle>
          <CardDescription>Lectura tokenAllowed para tokens del deployment con dirección conocida.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Símbolo</th>
                <th className="py-2">Permitido</th>
                <th className="py-2">Dirección</th>
              </tr>
            </thead>
            <tbody>
              {tokens.map((t) => (
                <tr key={t.symbol} className="border-t border-white/5 text-slate-300">
                  <td className="py-2">{t.symbol}</td>
                  <td className="py-2">
                    <Badge variant={t.allowed ? "riskA" : "riskX"}>{t.allowed ? "Sí" : "No"}</Badge>
                  </td>
                  <td className="py-2 font-mono text-xs">{t.address || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {tokens.length === 0 ? <p className="text-xs text-slate-500">Sin tokens en deployment o sin lectura.</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
