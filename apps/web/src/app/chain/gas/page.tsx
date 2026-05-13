"use client";

import { MetricCard } from "@/components/operational/metric-card";
import { RefreshControl } from "@/components/operational/refresh-control";
import { DataSourceBadge } from "@/components/data-source-badge";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { useChainOpsSnapshot } from "@/hooks/use-chain-ops-snapshot";

export default function ChainGasPage() {
  const { rpcLive, loading, load, lastSyncedAt } = useChainOpsSnapshot();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-50">Gas</h1>
          <p className="text-sm text-slate-400">Precio actual desde el nodo RPC del servidor (wei).</p>
          <DataSourceBadge className="mt-2" kind="api" title="/api/chain-status → getGasPrice" />
        </div>
        <RefreshControl onRefresh={() => void load()} loading={loading} />
      </div>
      <LastUpdatedLabel iso={lastSyncedAt} />
      <MetricCard
        title="Gas price"
        value={rpcLive?.gasPriceWei ? `${rpcLive.gasPriceWei} wei` : "sin respuesta"}
        hint="Gas nativo en devnet: RXG cuando aplica perfil native-gas"
      />
    </div>
  );
}
