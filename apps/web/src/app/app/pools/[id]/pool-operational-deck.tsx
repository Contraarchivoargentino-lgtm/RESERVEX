"use client";

import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import type { PoolHealthResult } from "@/lib/pool-health";
import { PoolHealthCard } from "@/components/pool/pool-health-card";
import { PoolEconomicsCard } from "@/components/pool/pool-economics-card";
import { PoolFeeBreakdown } from "@/components/pool/pool-fee-breakdown";
import { PoolRiskSummary } from "@/components/pool/pool-risk-summary";
import { PoolSlippageTable } from "@/components/pool/pool-slippage-table";
import { PoolActionPanel } from "@/components/pool/pool-action-panel";
import { RefreshControl } from "@/components/operational/refresh-control";
import { EmptyState } from "@/components/operational/empty-state";
import { ErrorState } from "@/components/operational/error-state";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { SectionErrorBoundary } from "@/components/operational/section-error-boundary";
import { ChartSkeleton } from "@/components/charts/chart-skeleton";
import { poolKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import sampleCampaigns from "@/lib/economics/sample-campaigns.json";

const LazyPoolReserveChart = dynamic(
  () => import("@/components/pool/pool-reserve-chart").then((m) => m.PoolReserveChart),
  { ssr: false, loading: () => <ChartSkeleton className="h-48" /> },
);

type Report = {
  pools: PoolHealthResult[];
  generatedAt?: string;
  rpcAvailable?: boolean;
  indexerPresent?: boolean;
  errors?: string[];
};

export function PoolOperationalDeck({ poolId }: { poolId: string }) {
  const q = useQuery({
    queryKey: poolKeys.health(),
    queryFn: async () => {
      const r = await fetch("/api/pool-health");
      if (!r.ok) throw new Error(await r.text());
      return (await r.json()) as Report;
    },
    staleTime: STALE.poolHealth,
  });

  const health = q.data?.pools.find((_) => _.poolId === poolId);

  if (q.isLoading) {
    return <div className="h-32 animate-pulse rounded-xl bg-rx-line/20" />;
  }

  if (q.error) {
    return <ErrorState title="No se pudo cargar pool health">{(q.error as Error).message}</ErrorState>;
  }

  if (!health) {
    return (
      <EmptyState title="Sin métricas de salud para este pool">
        Verificá deployment y <code className="font-mono text-rx-accent">/api/pool-health</code>.
      </EmptyState>
    );
  }

  const hasCampaign = (sampleCampaigns as { targetPool?: string }[]).some(
    (c) => c.targetPool?.toLowerCase() === health.poolAddress.toLowerCase(),
  );

  const r0 = BigInt(health.reserve0);
  const r1 = BigInt(health.reserve1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <p className="text-xs text-rx-muted">
            RPC: {q.data?.rpcAvailable ? "OK" : "no"} · Indexer pools: {q.data?.indexerPresent ? "OK" : "no"}
          </p>
          <LastUpdatedLabel iso={q.data?.generatedAt} />
        </div>
        <RefreshControl label="Refresh salud" loading={q.isFetching} onRefresh={() => void q.refetch()} />
      </div>
      <PoolActionPanel poolId={poolId} poolAddress={health.poolAddress} paused={health.riskSnapshot.paused} />
      <div className="grid gap-4 lg:grid-cols-2">
        <PoolHealthCard health={health} />
        <PoolRiskSummary health={health} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <PoolEconomicsCard
          health={health}
          feeTotalBps={health.feeTotalBps}
          reserve0={r0}
          reserve1={r1}
          token0Decimals={health.token0Decimals}
          token1Decimals={health.token1Decimals}
          hasActiveCampaign={hasCampaign}
        />
        <PoolFeeBreakdown riskCategory={health.riskSnapshot.riskCategory} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SectionErrorBoundary>
          <LazyPoolReserveChart
            reserve0={r0}
            reserve1={r1}
            symbol0={health.token0Symbol}
            symbol1={health.token1Symbol}
            decimals0={health.token0Decimals}
            decimals1={health.token1Decimals}
          />
        </SectionErrorBoundary>
        <PoolSlippageTable reserve0={r0} reserve1={r1} feeTotalBps={health.feeTotalBps} />
      </div>
    </div>
  );
}
