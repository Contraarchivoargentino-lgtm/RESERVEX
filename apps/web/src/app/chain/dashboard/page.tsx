import dynamic from "next/dynamic";
import { MetricCardSkeleton } from "@/components/charts/chart-skeleton";

const ChainOpsFullDashboard = dynamic(
  () => import("@/components/chain/chain-ops-full-dashboard").then((m) => m.ChainOpsFullDashboard),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4" aria-busy="true" aria-label="Cargando panel chain ops">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <MetricCardSkeleton key={i} />
          ))}
        </div>
      </div>
    ),
  },
);

export default function ChainDashboardPage() {
  return <ChainOpsFullDashboard />;
}
