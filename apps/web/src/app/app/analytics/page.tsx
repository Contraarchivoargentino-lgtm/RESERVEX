import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { EmptyState } from "@/components/operational/empty-state";
import { DataSourceBadge } from "@/components/data-source-badge";

export default function AnalyticsPage() {
  return (
    <div className="rx-surface space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">Inteligencia operativa</p>
        <h1 className="text-2xl font-semibold text-rx-ink">Analytics</h1>
        <p className="mt-1 max-w-2xl text-sm text-rx-muted">
          Agregados como TVL o volumen dependen del indexer PostgreSQL y de vistas materializadas. Sin ese feed, esta pantalla no muestra cifras
          inventadas.
        </p>
        <DataSourceBadge
          className="mt-2"
          kind="indexer"
          title="Cuando el indexer esté activo: protocol_metrics y tablas de agregación acordadas al deployment"
        />
      </div>

      <EmptyState title="Sin feed de analytics conectado en este entorno">
        Activá el indexer y exponé las consultas acordadas para ver métricas institucionales aquí. Para datos operativos verificables ahora, usá{" "}
        <Link href="/app/dashboard" className="text-cyan-300 hover:underline">
          dashboard
        </Link>
        ,{" "}
        <Link href="/app/pools" className="text-cyan-300 hover:underline">
          pools
        </Link>{" "}
        o{" "}
        <Link href="/chain/dashboard" className="text-cyan-300 hover:underline">
          chain ops
        </Link>
        .
      </EmptyState>

      <Card className="rx-card rx-card-hover border-rx-line">
        <CardHeader>
          <CardTitle>Pools y salud</CardTitle>
          <CardDescription>Listado y puntuación desde deployment y GET /api/pool-health.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-rx-muted">
          <Link href="/app/pools" className="text-cyan-300 hover:underline">
            Ir a pools →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
