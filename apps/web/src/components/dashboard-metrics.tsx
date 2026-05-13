"use client";

import { useReserveXPools } from "@/hooks/use-reservex-pools";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { isOnchainDataMode, allowMockData } from "@/lib/data-source";

export function DashboardMetrics() {
  const { pools, isLoading, canUseContracts, isHydrating } = useReserveXPools();
  const mockAllowed = allowMockData();

  const modeKind = canUseContracts ? "onchain" : mockAllowed ? "api" : "unavailable";
  const syncHealth = isHydrating || isLoading ? "warn" : "ok";

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-sm font-medium text-rx-muted">Mercados con reservas registradas</CardTitle>
            <DataSourceBadge kind={modeKind} title={canUseContracts ? "Lecturas getReserves" : "Mock o sin contratos"} />
          </div>
        </CardHeader>
        <CardContent className="rx-figure text-3xl font-semibold text-rx-accent">
          {isLoading || isHydrating ? "…" : pools.length}
        </CardContent>
      </Card>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-sm font-medium text-rx-muted">Modo de datos</CardTitle>
            <DataSourceBadge kind="static-doc" title="Derivado de env + deployment + flags" />
          </div>
        </CardHeader>
        <CardContent className="text-sm text-rx-ink">
          {isOnchainDataMode()
            ? "NEXT_PUBLIC_RESERVEX_DATA_SOURCE=onchain (API/hook priorizan cadena)"
            : !pools.length
              ? isLoading || isHydrating
                ? "…"
                : "Sin mercados listados"
              : pools[0]?.source === "mock"
                ? "Demostración (mock permitido en dev)"
                : "Contratos / RPC"}
        </CardContent>
      </Card>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-sm font-medium text-rx-muted">Estado de sincronización</CardTitle>
            <DataSourceBadge kind="api" health={syncHealth} />
          </div>
        </CardHeader>
        <CardContent className="text-sm text-rx-ink">
          {isHydrating || isLoading ? "Sincronizando lecturas…" : "Listo para operar en esta sesión"}
        </CardContent>
      </Card>
    </div>
  );
}
