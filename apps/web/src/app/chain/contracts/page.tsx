"use client";

import { ChainContractsTable } from "@/components/chain-contracts-table";
import { RefreshControl } from "@/components/operational/refresh-control";
import { DataSourceBadge } from "@/components/data-source-badge";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { useChainOpsSnapshot } from "@/hooks/use-chain-ops-snapshot";

export default function ChainContractsPage() {
  const { contractEntries, loading, load, lastSyncedAt } = useChainOpsSnapshot();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-50">Contratos</h1>
          <p className="text-sm text-slate-400">Direcciones del deployment activo y verificación de bytecode (tabla inferior).</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <DataSourceBadge kind="api" title="Deployment desde /api/deployment" />
            <DataSourceBadge kind="onchain" title="Bytecode vía /api/contract-bytecode" />
          </div>
        </div>
        <RefreshControl onRefresh={() => void load()} loading={loading} />
      </div>
      <LastUpdatedLabel iso={lastSyncedAt} />
      <ChainContractsTable entries={contractEntries} />
    </div>
  );
}
