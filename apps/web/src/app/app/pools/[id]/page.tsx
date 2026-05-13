import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getPoolById } from "@/lib/mock-data";
import { getServerDeployment } from "@/lib/active-deployment";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PoolReservesPanel } from "./pool-reserves-panel";
import { DataSourceBadge } from "@/components/data-source-badge";
import { ExplorerLink } from "@/components/operational/explorer-link";
import { EmptyState } from "@/components/operational/empty-state";
import { PoolOperationalDeck } from "./pool-operational-deck";

type DeploymentPool = {
  address: string;
  token0: string;
  token1: string;
  riskCategory: number;
};

function riskLetter(c?: number) {
  switch (c) {
    case 0:
      return "A";
    case 1:
      return "B";
    case 2:
      return "C";
    case 3:
      return "D";
    default:
      return "A";
  }
}

export default function PoolDetailPage({ params }: { params: { id: string } }) {
  const raw = decodeURIComponent(params.id);
  const dep = getServerDeployment();
  const pools = dep.pools as Record<string, DeploymentPool>;

  if (/^0x[a-fA-F0-9]{40}$/.test(raw)) {
    const hit = Object.entries(pools).find(([, p]) => p.address.toLowerCase() === raw.toLowerCase());
    if (hit) {
      redirect(`/app/pools/${encodeURIComponent(hit[0])}`);
    }
    notFound();
  }

  const depPool = pools[raw];
  const mockPool = getPoolById(raw);

  if (!depPool && !mockPool) {
    notFound();
  }

  const tokens = dep.tokens as Record<string, { address: string; symbol: string; decimals: number }>;
  const t0 = tokens
    ? Object.values(tokens).find((t) => t.address.toLowerCase() === depPool?.token0.toLowerCase())
    : undefined;
  const t1 = tokens
    ? Object.values(tokens).find((t) => t.address.toLowerCase() === depPool?.token1.toLowerCase())
    : undefined;

  const titleSymbols = depPool
    ? `${t0?.symbol ?? depPool.token0.slice(0, 8)} / ${t1?.symbol ?? depPool.token1.slice(0, 8)}`
    : `${mockPool!.token0.symbol} / ${mockPool!.token1.symbol}`;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-rx-accent">Pool</p>
        <h1 className="text-2xl font-semibold text-rx-ink">{titleSymbols}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {depPool ? (
            <>
              <DataSourceBadge kind="onchain" />
              <DataSourceBadge kind="future" title="Histórico de swaps vía indexer — no cableado en esta vista" />
            </>
          ) : (
            <>
              <DataSourceBadge kind="unavailable" title="Pool solo en datos demo" />
            </>
          )}
        </div>
        <p className="mt-1 text-sm text-rx-muted">
          {depPool ? (
            <>
              Fee y riesgo: categoría {depPool.riskCategory} ·{" "}
              <ExplorerLink address={depPool.address} className="text-xs">
                Ver contrato
              </ExplorerLink>
            </>
          ) : (
            <>Estado demo — con deploy real este detalle enlaza a contrato y reservas vivas.</>
          )}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle>Reservas</CardTitle>
            <CardDescription>
              {depPool ? "Lectura directa del contrato pool (requiere wallet en red correcta)." : "Valores de demostración locales."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-rx-muted">
            {depPool && t0 && t1 ? (
              <PoolReservesPanel
                poolAddress={depPool.address as `0x${string}`}
                decimals0={t0.decimals}
                decimals1={t1.decimals}
                symbol0={t0.symbol}
                symbol1={t1.symbol}
              />
            ) : mockPool ? (
              <>
                <div className="flex justify-between">
                  <span>{mockPool.token0.symbol}</span>
                  <span className="font-mono text-rx-ink">{mockPool.reserve0}</span>
                </div>
                <div className="flex justify-between">
                  <span>{mockPool.token1.symbol}</span>
                  <span className="font-mono text-rx-ink">{mockPool.reserve1}</span>
                </div>
              </>
            ) : (
              <EmptyState title="Sin vista de reservas">No hay pool en deployment ni mock para este id.</EmptyState>
            )}
          </CardContent>
        </Card>

        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle>LP y riesgo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-rx-muted">
            <div className="flex justify-between">
              <span>Tu participación LP</span>
              <span>Conectá wallet + posición (futuro: balance LP por usuario)</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Riesgo</span>
              <Badge className="border-rx-line bg-rx-accentDim text-rx-ink">
                Cat. {depPool ? riskLetter(depPool.riskCategory) : mockPool!.risk}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href="/app/liquidity/add" className="text-rx-accent hover:underline">
                Agregar liquidez
              </Link>
              <span className="text-rx-line">|</span>
              <Link href="/app/liquidity/remove" className="text-rx-accent hover:underline">
                Retirar
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle>Swaps y fee distribution</CardTitle>
          <CardDescription>Serie temporal solo con indexer; sin histórico verificable abajo.</CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState title="Sin serie temporal indexada en esta vista">
            Cuando el indexer exponga eventos agregados, enlazamos a <code className="font-mono text-rx-accent">/api/analytics</code> u homólogo.
            No mostramos gráficos inventados.
          </EmptyState>
        </CardContent>
      </Card>

      {depPool ? <PoolOperationalDeck poolId={raw} /> : null}
    </div>
  );
}
