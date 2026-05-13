import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";

export default function EnterpriseReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Informes</h1>
        <p className="text-sm text-rx-muted">
          Informes automatizados de liquidez, fees y ejecución no están disponibles como producto completo en este entorno.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <DataSourceBadge kind="future" title="Export programado / BI: función futura" />
          <DataSourceBadge kind="documented" title="Endpoints de lectura actuales en /api y servicio Express" />
        </div>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Snapshot operativo</CardTitle>
          <CardDescription>Hoy podés componer vistas desde APIs públicas de diagnóstico.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-rx-muted">
          <p>
            Usá{" "}
            <Link href="/api/analytics" className="text-rx-accent hover:underline" target="_blank" rel="noreferrer">
              /api/analytics
            </Link>
            ,{" "}
            <Link href="/api/pool-health" className="text-rx-accent hover:underline" target="_blank" rel="noreferrer">
              /api/pool-health
            </Link>{" "}
            y el panel{" "}
            <Link href="/app/analytics" className="text-rx-accent hover:underline">
              Analytics
            </Link>{" "}
            en la app.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
