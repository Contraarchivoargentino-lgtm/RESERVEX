import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAdminMetricsSnapshot } from "@/lib/admin-metrics";
import { AdminSystemHealthIsland } from "@/components/admin-system-health-island";

export default async function AdminDashboardPage() {
  const m = getAdminMetricsSnapshot();

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <AdminSystemHealthIsland />
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Panel de protocolo</h1>
        <p className="text-sm text-rx-muted">Vista operativa MVP; futuro: multisig / timelock.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-sm text-rx-muted">TVL</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold text-rx-ink">{m.tvl}</CardContent>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-sm text-rx-muted">Volumen 24h</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold text-rx-ink">{m.vol24h}</CardContent>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-sm text-rx-muted">Fees protocolo</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold text-rx-ink">{m.protocolFees}</CardContent>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-sm text-rx-muted">Arbitrajes OK</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold text-rx-ink">{m.arbExecuted}</CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-base">Tesorería / riesgo</CardTitle>
            <CardDescription>Saldos agregados (mock u on-chain según despliegue).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 text-sm text-rx-muted">
            <div>Tesorería: {m.treasury}</div>
            <div>Fondo de riesgo: {m.riskFund}</div>
          </CardContent>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-base">Pools</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-rx-muted">
            Activos: {m.poolsActive} · Pausados: {m.poolsPaused}
          </CardContent>
        </Card>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">API y alertas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-rx-muted">
          <div>Requests API (24h, mock): {m.apiRequests24h}</div>
          {m.alerts.map((a) => (
            <div key={a.message} className="rounded border border-rx-line/60 px-2 py-1 text-rx-ink">
              [{a.level}] {a.message}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
