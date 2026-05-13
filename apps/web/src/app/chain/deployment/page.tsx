"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RefreshControl } from "@/components/operational/refresh-control";
import { CopyValueButton } from "@/components/operational/copy-value-button";
import { ExplorerLink } from "@/components/operational/explorer-link";
import { DataSourceBadge } from "@/components/data-source-badge";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { useChainOpsSnapshot } from "@/hooks/use-chain-ops-snapshot";

export default function ChainDeploymentPage() {
  const { deployment, loading, load, lastSyncedAt } = useChainOpsSnapshot();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-50">Deployment</h1>
          <p className="text-sm text-slate-400">Snapshot JSON servido por Next (mismo origen que operaciones on-chain en este entorno).</p>
          <DataSourceBadge className="mt-2" kind="api" title="GET /api/deployment" />
        </div>
        <RefreshControl onRefresh={() => void load()} loading={loading} />
      </div>
      <LastUpdatedLabel iso={lastSyncedAt} />
      {deployment?.path ? (
        <p className="text-sm text-slate-300">
          Ruta archivo: <span className="font-mono text-cyan-200">{deployment.path}</span>{" "}
          <CopyValueButton value={deployment.path} label="Copiar" className="h-8" />
        </p>
      ) : deployment?.error ? (
        <p className="text-sm text-amber-200">Deployment no disponible: {deployment.error}</p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-white/10 bg-slate-950/50">
          <CardHeader>
            <CardTitle className="text-base">Red</CardTitle>
            <CardDescription>{deployment?.network ?? "—"}</CardDescription>
          </CardHeader>
          <CardContent className="font-mono text-sm text-slate-300">chainId {deployment?.chainId ?? "—"}</CardContent>
        </Card>
        <Card className="border-white/10 bg-slate-950/50">
          <CardHeader>
            <CardTitle className="text-base">Contratos</CardTitle>
            <CardDescription>{Object.keys(deployment?.contracts ?? {}).length} claves</CardDescription>
          </CardHeader>
        </Card>
        <Card className="border-white/10 bg-slate-950/50">
          <CardHeader>
            <CardTitle className="text-base">Pools</CardTitle>
            <CardDescription>{Object.keys(deployment?.pools ?? {}).length} pools</CardDescription>
          </CardHeader>
        </Card>
      </div>
      <Card className="border-white/10 bg-slate-950/50">
        <CardHeader>
          <CardTitle>Pools</CardTitle>
          <CardDescription>Enlazados a la app</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-slate-300">
          {Object.entries(deployment?.pools ?? {}).map(([id, pool]) => (
            <div key={id} className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 py-2">
              <Link className="text-cyan-300 hover:underline" href={`/app/pools/${encodeURIComponent(id)}`}>
                {id}
              </Link>
              <div className="flex items-center gap-2">
                <span className="font-mono">{pool.address}</span>
                <ExplorerLink address={pool.address} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
