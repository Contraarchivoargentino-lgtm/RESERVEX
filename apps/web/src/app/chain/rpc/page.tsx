"use client";

import { MetricCard } from "@/components/operational/metric-card";
import { RefreshControl } from "@/components/operational/refresh-control";
import { DataSourceBadge } from "@/components/data-source-badge";
import { CopyValueButton } from "@/components/operational/copy-value-button";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { StaleDataWarning } from "@/components/operational/stale-data-warning";
import { useChainOpsSnapshot } from "@/hooks/use-chain-ops-snapshot";

export default function ChainRpcPage() {
  const { rpcLive, loading, load, rpcUrl, chainIdDisplay, lastSyncedAt } = useChainOpsSnapshot();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-50">RPC</h1>
          <p className="text-sm text-slate-400">URL pública cliente y respuesta del servidor vía /api/chain-status.</p>
          <DataSourceBadge className="mt-2" kind="api" />
        </div>
        <RefreshControl onRefresh={() => void load()} loading={loading} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <LastUpdatedLabel iso={lastSyncedAt} />
        <CopyValueButton value={rpcUrl || ""} label="Copiar RPC (cliente)" className="h-8" />
        {chainIdDisplay ? <CopyValueButton value={String(chainIdDisplay)} label="Copiar chainId" className="h-8" /> : null}
      </div>
      <StaleDataWarning stale={Boolean(rpcLive?.error)}>Falló la lectura RPC. Revisá RESERVEX_RPC_URL / INDEXER_RPC_URL en el servidor.</StaleDataWarning>
      <div className="grid gap-4 md:grid-cols-2">
        <MetricCard
          title="RPC (env cliente)"
          value={rpcUrl || "—"}
          hint="NEXT_PUBLIC_RESERVEX_CDK_RPC_URL o último rpcUrl de /api/chain-status"
        />
        <MetricCard title="Chain ID" value={chainIdDisplay != null ? String(chainIdDisplay) : "—"} />
        <MetricCard
          title="Último bloque"
          value={rpcLive?.blockNumber ? `#${BigInt(rpcLive.blockNumber).toLocaleString()}` : "—"}
          hint={rpcLive?.error}
        />
      </div>
    </div>
  );
}
