"use client";

import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReserveXTreasuryBalances } from "@/hooks/use-reservex-treasury-balances";
import { TreasuryInstitutionalPanel } from "@/components/treasury/treasury-institutional-panel";
import { TreasuryOwnedLiquiditySection } from "@/components/treasury/treasury-owned-liquidity-section";
import { DataSourceBadge } from "@/components/data-source-badge";
import { EmptyState } from "@/components/operational/empty-state";
import { ChartSkeleton } from "@/components/charts/chart-skeleton";
import { SectionErrorBoundary } from "@/components/operational/section-error-boundary";

const LazyTreasuryDistributionChart = dynamic(
  () => import("@/components/treasury-distribution-chart").then((m) => m.TreasuryDistributionChart),
  { ssr: false, loading: () => <ChartSkeleton className="h-72" /> },
);

export default function TreasuryPage() {
  const { balances, canUseContracts } = useReserveXTreasuryBalances();
  const visibleBalances = balances.filter((b) => b.amount !== "0").slice(0, 16);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-semibold text-slate-50">Tesorería</h1>
        <DataSourceBadge kind={canUseContracts ? "onchain" : "unavailable"} title="Balances vía balanceOfFund en contrato treasury" />
      </div>
      <TreasuryInstitutionalPanel />
      <TreasuryOwnedLiquiditySection />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2 text-base">
              {canUseContracts ? "Balances on-chain" : "Sin lectura on-chain"}
              {!canUseContracts ? <DataSourceBadge kind="future" title="Configurá deployment + treasury en env" /> : null}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-slate-300">
            {canUseContracts && visibleBalances.length > 0 ? (
              visibleBalances.map((b) => <Row key={`${b.fund}-${b.symbol}`} label={`${b.fund} · ${b.symbol}`} value={b.amount} />)
            ) : canUseContracts ? (
              <EmptyState title="Saldos cero en esta lectura">Todos los fondos reportaron 0 átomos para los pares configurados.</EmptyState>
            ) : (
              <EmptyState title="No hay balances reales en esta vista">
                Los montos decorativos en USD fueron retirados: sin contrato treasury activo no mostramos cifras inventadas.
              </EmptyState>
            )}
          </CardContent>
        </Card>
        <SectionErrorBoundary>
          <LazyTreasuryDistributionChart />
        </SectionErrorBoundary>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-white/5 py-2">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-100">{value}</span>
    </div>
  );
}
