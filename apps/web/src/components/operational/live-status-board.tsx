"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricCard } from "@/components/operational/metric-card";
import { RefreshControl } from "@/components/operational/refresh-control";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { DataSourceBadge } from "@/components/data-source-badge";
import { chainKeys, deploymentKeys, poolKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";
import { RuntimeTruthPanel } from "@/components/operational/runtime-truth-panel";

type ChainJson = {
  blockNumber?: string;
  chainId?: number;
  rpcUrl?: string | null;
  error?: string;
  message?: string;
};

type DeployJson = {
  contracts?: Record<string, string>;
  pools?: Record<string, unknown>;
  tokens?: Record<string, unknown>;
  path?: string;
  network?: string;
  error?: string;
};

export function LiveStatusBoard({ variant = "full" }: { variant?: "full" | "embedded" }) {
  const qc = useQueryClient();
  const [synced, setSynced] = useState<string | undefined>(undefined);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: chainKeys.status() }),
      qc.invalidateQueries({ queryKey: deploymentKeys.snapshot() }),
      qc.invalidateQueries({ queryKey: poolKeys.health() }),
      qc.invalidateQueries({ queryKey: poolKeys.healthSummary() }),
    ]);
    setSynced(new Date().toISOString());
  }, [qc]);

  const chainQ = useQuery({
    queryKey: chainKeys.status(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/chain-status");
      return (await r.json()) as ChainJson;
    },
    staleTime: STALE.chainStatus,
  });

  const depQ = useQuery({
    queryKey: deploymentKeys.snapshot(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/deployment");
      return (await r.json()) as DeployJson;
    },
    staleTime: STALE.deployment,
  });

  const poolHealthQ = useQuery({
    queryKey: poolKeys.health(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/pool-health");
      if (!r.ok) return null;
      return (await r.json()) as { pools: { poolId: string; label: string; score: number }[]; rpcAvailable?: boolean };
    },
    staleTime: STALE.poolHealth,
  });

  useEffect(() => {
    setSynced(new Date().toISOString());
  }, [chainQ.dataUpdatedAt, depQ.dataUpdatedAt, poolHealthQ.dataUpdatedAt]);

  const c = chainQ.data;
  const dep = depQ.data;

  const inner = (
    <>
      <RuntimeTruthPanel />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {variant === "full" ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rx-accent">Operaciones</p>
              <h2 className="text-2xl font-semibold text-rx-ink">Live status</h2>
              <p className="mt-1 max-w-2xl text-sm text-rx-muted">
                Composición de cadena, deployment y salud de pools. Datos desde endpoints del servidor Next.
              </p>
            </>
          ) : (
            <h2 className="text-lg font-semibold text-rx-ink">Estado del sistema</h2>
          )}
          <div className="mt-2">
            <LastUpdatedLabel iso={synced} />
          </div>
        </div>
        <RefreshControl
          label="Actualizar todo"
          loading={chainQ.isFetching || depQ.isFetching || poolHealthQ.isFetching}
          onRefresh={() => void refreshAll()}
          autoRefreshEnabled={autoRefresh}
          onAutoRefreshChange={setAutoRefresh}
          autoRefreshIntervalMs={25_000}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <DataSourceBadge kind="api" title="/api/chain-status + /api/deployment + /api/pool-health" />
        <Badge variant={c?.blockNumber ? "riskA" : "riskX"}>{c?.blockNumber ? "RPC respondió" : "RPC sin bloque"}</Badge>
        <Link href="/chain/dashboard" className="text-sm font-medium text-rx-accent hover:underline">
          Chain dashboard →
        </Link>
        <Link href="/app/terminal" className="text-sm font-medium text-rx-accent hover:underline">
          Terminal →
        </Link>
      </div>

      {dep?.path ? (
        <p className="text-[11px] text-rx-muted">
          Deployment: <span className="font-mono text-rx-ink/90">{dep.path}</span>
          {dep.network ? (
            <>
              {" "}
              · red <span className="text-rx-ink/85">{dep.network}</span>
            </>
          ) : null}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <MetricCard title="Chain ID" value={c?.chainId != null ? String(c.chainId) : "—"} />
        <MetricCard title="Bloque" value={c?.blockNumber ? `#${BigInt(c.blockNumber).toLocaleString()}` : "—"} />
        <MetricCard title="Pools (deployment)" value={String(Object.keys(dep?.pools ?? {}).length)} />
        <MetricCard title="Contratos" value={String(Object.keys(dep?.contracts ?? {}).length)} />
        <MetricCard title="Tokens (deployment)" value={String(Object.keys(dep?.tokens ?? {}).length)} />
        <MetricCard
          title="Pool-health RPC"
          value={poolHealthQ.data?.rpcAvailable === false ? "no" : poolHealthQ.data?.rpcAvailable ? "ok" : "—"}
        />
      </div>

      <Card className="rx-terminal-scan border-rx-line bg-rx-surface/45">
        <CardHeader>
          <CardTitle className="text-base text-rx-ink">Salud por pool (snapshot)</CardTitle>
          <CardDescription className="text-rx-muted">GET /api/pool-health</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto text-sm">
          <table className="w-full text-left">
            <thead className="text-xs uppercase text-rx-muted">
              <tr>
                <th className="py-2">Pool</th>
                <th className="py-2">Label</th>
                <th className="py-2">Score</th>
              </tr>
            </thead>
            <tbody>
              {(poolHealthQ.data?.pools ?? []).map((p) => (
                <tr key={p.poolId} className="border-t border-rx-line/60 text-rx-ink/90">
                  <td className="py-2">
                    <Link className="font-medium text-rx-accent hover:underline" href={`/app/pools/${encodeURIComponent(p.poolId)}`}>
                      {p.poolId}
                    </Link>
                  </td>
                  <td className="py-2">{p.label}</td>
                  <td className="py-2 tabular-nums">{p.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {poolHealthQ.isLoading ? <p className="text-xs text-rx-muted">Cargando…</p> : null}
        </CardContent>
      </Card>

      <p className="text-xs text-rx-muted">
        Runbook:{" "}
        <Link href="/chain/runbook" className="font-medium text-rx-accent hover:underline">
          /chain/runbook
        </Link>{" "}
        y <code className="rounded bg-rx-canvas/80 px-1 text-rx-ink/90">docs/CHAIN_RUNBOOK.md</code> en el repo.
      </p>
    </>
  );

  if (variant === "embedded") {
    return <div className="space-y-6">{inner}</div>;
  }
  return <div className="space-y-6">{inner}</div>;
}
