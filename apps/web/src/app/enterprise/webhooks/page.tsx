import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const EVENTS = [
  { topic: "swap.executed", status: "activo", url: "https://example.com/hook" },
  { topic: "arbitrage.filled", status: "pausado", url: "—" },
];

export default function EnterpriseWebhooksPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Webhooks (mock)</h1>
        <p className="text-sm text-rx-muted">Sin entrega real en MVP; estructura para integraciones empresariales.</p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Suscripciones simuladas</CardTitle>
          <CardDescription>Firmas HMAC y reintentos: roadmap; hoy solo UI.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3 text-sm">
            {EVENTS.map((e) => (
              <li key={e.topic} className="rounded-lg border border-rx-line px-3 py-2">
                <div className="font-medium text-rx-ink">{e.topic}</div>
                <div className="text-rx-muted">
                  {e.status} · {e.url}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
