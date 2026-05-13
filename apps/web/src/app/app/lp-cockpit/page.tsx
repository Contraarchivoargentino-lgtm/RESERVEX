import Link from "next/link";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/charts/chart-skeleton";

const LpCockpitPanel = dynamic(
  () => import("@/components/lp/lp-cockpit-panel").then((m) => m.LpCockpitPanel),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4" aria-busy="true" aria-label="Cargando LP cockpit">
        <TableSkeleton rows={8} />
      </div>
    ),
  },
);

export default function LpCockpitPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">Liquidity provider</p>
        <h1 className="text-2xl font-semibold text-rx-ink">LP Cockpit</h1>
        <p className="text-sm text-rx-muted">
          Vista operativa de posiciones LP por wallet. Métricas de fees y pérdida impermanente requieren datos adicionales del indexer: si no están
          disponibles, no se muestran como “reales”.
        </p>
      </div>

      <LpCockpitPanel showWalletCard />

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Resumen de cartera (referencia)</CardTitle>
          <CardDescription>Token metadata de demo donde aplique — no es saldo on-chain.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Link href="/app/portfolio">
            <Button variant="outline" size="sm">
              Ver portfolio extendido
            </Button>
          </Link>
          <Link href="/app/liquidity">
            <Button variant="ghost" size="sm">
              Centro de liquidez
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
