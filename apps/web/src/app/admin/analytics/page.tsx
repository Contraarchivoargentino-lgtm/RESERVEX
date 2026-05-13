import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminAnalyticsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Analytics (admin)</h1>
        <p className="text-sm text-rx-muted">Series agregadas; enlazar indexer cuando esté activo.</p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Resumen</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm text-rx-muted md:grid-cols-3">
          <div>Swaps 24h (mock): 3.124</div>
          <div>Vol notional: $4.2M</div>
          <div>Arb intentos: 48 / exitosos 12</div>
        </CardContent>
      </Card>
    </div>
  );
}
