"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RefreshControl } from "@/components/operational/refresh-control";
import { DataSourceBadge } from "@/components/data-source-badge";
import { SystemStatusBar } from "@/components/operational/system-status-bar";
import { SectionErrorBoundary } from "@/components/operational/section-error-boundary";
import { useReserveXPools } from "@/hooks/use-reservex-pools";
import { chainKeys, deploymentKeys, poolKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";
import { cn } from "@/lib/utils";

type TerminalTab = "overview" | "pools";

function TerminalPoolsTable() {
  const { pools, canUseContracts } = useReserveXPools();

  const ph = useQuery({
    queryKey: poolKeys.health(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/pool-health");
      if (!r.ok) return { pools: [] as { poolId: string; label: string; score: number }[] };
      return (await r.json()) as { pools: { poolId: string; label: string; score: number }[] };
    },
    staleTime: STALE.poolHealth,
  });

  return (
    <>
      <Card className="border-white/10 bg-slate-950/60 py-0 lg:col-span-4">
        <CardHeader className="py-2">
          <CardTitle className="text-[11px] font-semibold uppercase text-slate-400">Deployment + pools UI</CardTitle>
          <CardDescription className="text-[10px]">Lecturas compartidas vía TanStack Query (misma clave que Live status).</CardDescription>
        </CardHeader>
        <CardContent className="pb-2 pt-0">
          <div className="flex flex-wrap gap-2">
            <span>pools UI: {pools.length}</span>
            <span className="text-slate-600">|</span>
            <span>{canUseContracts ? "lectura on-chain" : "demo / degradado"}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/10 bg-slate-950/60 lg:col-span-4">
        <CardHeader className="py-2">
          <CardTitle className="text-[11px] font-semibold uppercase text-slate-400">Pool health</CardTitle>
          <DataSourceBadge kind="api" title="/api/pool-health" />
        </CardHeader>
        <CardContent className="overflow-x-auto pb-2">
          <table className="w-full text-left">
            <thead className="border-b border-white/10 text-[10px] uppercase text-slate-500">
              <tr>
                <th className="py-1 pr-2">pool</th>
                <th className="py-1 pr-2">label</th>
                <th className="py-1 pr-2">score</th>
                <th className="py-1 text-right">flag</th>
              </tr>
            </thead>
            <tbody>
              {(ph.data?.pools ?? []).map((p) => (
                <tr key={p.poolId} className="border-t border-white/5">
                  <td className="py-1 pr-2">
                    <Link className="text-cyan-200 hover:underline" href={`/app/pools/${encodeURIComponent(p.poolId)}`}>
                      {p.poolId}
                    </Link>
                  </td>
                  <td className="py-1 pr-2">{p.label}</td>
                  <td className="py-1 pr-2 tabular-nums">{p.score}</td>
                  <td className="py-1 text-right">
                    <Badge variant="secondary" className="text-[9px]">
                      {p.score >= 70 ? "ok" : "rev"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </>
  );
}

export default function TerminalPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<TerminalTab>("overview");
  const [docVisible, setDocVisible] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    const onVis = () => setDocVisible(typeof document !== "undefined" && !document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const refetchInterval = docVisible && autoRefresh ? 20_000 : false;

  const chainQ = useQuery({
    queryKey: chainKeys.status(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/chain-status");
      return r.json() as Promise<{ chainId?: number; blockNumber?: string; gasPriceWei?: string }>;
    },
    staleTime: STALE.chainStatus,
    refetchInterval,
  });

  const depQ = useQuery({
    queryKey: deploymentKeys.snapshot(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/deployment");
      return r.json() as Promise<{ contracts?: Record<string, string>; error?: string }>;
    },
    staleTime: STALE.deployment,
    refetchInterval,
  });

  const phLight = useQuery({
    queryKey: poolKeys.healthSummary(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/pool-health");
      if (!r.ok) return { poolCount: 0 };
      const j = (await r.json()) as { pools?: unknown[] };
      return { poolCount: Array.isArray(j.pools) ? j.pools.length : 0 };
    },
    staleTime: STALE.poolHealth,
    refetchInterval: tab === "overview" ? refetchInterval : false,
  });

  const onRefresh = useCallback(() => {
    void qc.invalidateQueries({ queryKey: chainKeys.status() });
    void qc.invalidateQueries({ queryKey: deploymentKeys.snapshot() });
    void qc.invalidateQueries({ queryKey: poolKeys.health() });
    void qc.invalidateQueries({ queryKey: poolKeys.healthSummary() });
  }, [qc]);

  return (
    <SectionErrorBoundary>
      <div className="space-y-3 font-mono text-[11px] leading-snug text-slate-300">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-cyan-400/80">Modo operador</p>
          <h1 className="text-lg font-semibold tracking-tight text-slate-50">ReserveX Terminal</h1>
        </div>
        <RefreshControl
          label="Refresh"
          loading={chainQ.isFetching || depQ.isFetching || phLight.isFetching}
          onRefresh={onRefresh}
          autoRefreshEnabled={autoRefresh}
          onAutoRefreshChange={setAutoRefresh}
          autoRefreshIntervalMs={20_000}
          pauseWhenDocumentHidden
        />
      </div>

      <div className="flex gap-1 border-b border-white/10 pb-2" role="tablist" aria-label="Secciones del terminal">
        {(
          [
            ["overview", "Overview"],
            ["pools", "Pools"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            id={`terminal-tab-${id}`}
            aria-controls={`terminal-panel-${id}`}
            onClick={() => setTab(id)}
            className={cn(
              "rx-focus-ring rounded-md px-3 py-1.5 text-[11px] font-medium transition-colors",
              tab === id ? "bg-cyan-500/20 text-cyan-100" : "text-slate-500 hover:bg-white/5 hover:text-slate-300",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <SystemStatusBar />

      {tab === "overview" && (
        <div id="terminal-panel-overview" role="tabpanel" aria-labelledby="terminal-tab-overview">
          <div className="grid gap-2 lg:grid-cols-4">
            <Card className="border-white/10 bg-slate-950/60 py-0">
              <CardHeader className="py-2">
                <CardTitle className="text-[11px] font-semibold uppercase text-slate-400">Red</CardTitle>
                <DataSourceBadge kind="api" />
              </CardHeader>
              <CardContent className="space-y-1 pb-2 pt-0">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">chainId</span>
                  <span>{chainQ.data?.chainId ?? "—"}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">bloque</span>
                  <span>{chainQ.data?.blockNumber ?? "—"}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">gas wei</span>
                  <span className="truncate">{chainQ.data?.gasPriceWei ?? "—"}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-white/10 bg-slate-950/60 py-0 lg:col-span-2">
              <CardHeader className="py-2">
                <CardTitle className="text-[11px] font-semibold uppercase text-slate-400">Deployment</CardTitle>
                <CardDescription className="text-[10px]">/api/deployment</CardDescription>
              </CardHeader>
              <CardContent className="pb-2 pt-0">
                <div className="flex flex-wrap gap-2">
                  <span>contratos: {Object.keys(depQ.data?.contracts ?? {}).length}</span>
                  <span className="text-slate-600">|</span>
                  <span>pools health (filas): {phLight.data?.poolCount ?? "—"}</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-500">tab Pools carga lista completa</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-white/10 bg-slate-950/60 py-0">
              <CardHeader className="py-2">
                <CardTitle className="text-[11px] font-semibold uppercase text-slate-400">Saltos</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 pb-2 pt-0 text-cyan-200/90">
                <Link href="/app/live-status" className="hover:underline">
                  Live status
                </Link>
                <Link href="/chain/dashboard" className="hover:underline">
                  Chain ops
                </Link>
                <Link href="/enterprise/market-maker" className="hover:underline">
                  MM console
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {tab === "pools" && (
        <div
          id="terminal-panel-pools"
          role="tabpanel"
          aria-labelledby="terminal-tab-pools"
          className="grid gap-2 lg:grid-cols-4"
        >
          <TerminalPoolsTable />
        </div>
      )}
      </div>
    </SectionErrorBoundary>
  );
}
