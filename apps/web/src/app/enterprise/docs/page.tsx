import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/pool-health",
    desc: "Salud operativa por pool; degrada sin RPC.",
    custody: "Sin custodia",
    status: "active" as const,
  },
  {
    method: "GET",
    path: "/api/quote",
    desc: "Cotización single-hop o ruta corta.",
    custody: "Sin custodia",
    status: "lite" as const,
  },
  {
    method: "GET",
    path: "/api/routes",
    desc: "Enumerar rutas candidatas y profundidad.",
    custody: "Sin custodia",
    status: "lite" as const,
  },
  {
    method: "GET",
    path: "/api/pools",
    desc: "Inventario de pools y riesgo.",
    custody: "Sin custodia",
    status: "active" as const,
  },
  {
    method: "GET",
    path: "/api/liquidity",
    desc: "Estado de liquidez agregada.",
    custody: "Sin custodia",
    status: "lite" as const,
  },
  {
    method: "GET",
    path: "/api/arbitrage/opportunities",
    desc: "Divergencia entre pools indexados; requiere indexer salvo modo mock.",
    custody: "Sin custodia",
    status: "lite" as const,
  },
  {
    method: "POST",
    path: "/api/build-swap",
    desc: "Construir calldata de swap (firmado por el cliente).",
    custody: "No custodia fondos",
    status: "active" as const,
  },
  {
    method: "POST",
    path: "/api/build-arbitrage",
    desc: "Construir calldata de arbitraje (cuando mock/config lo permiten).",
    custody: "No custodia fondos",
    status: "future" as const,
  },
  {
    method: "GET",
    path: "/api/treasury",
    desc: "Eventos/indexer o mocks degradados.",
    custody: "Sin custodia",
    status: "lite" as const,
  },
  {
    method: "GET",
    path: "/api/risk",
    desc: "RiskManager on-chain (no mock en prod).",
    custody: "Sin custodia",
    status: "active" as const,
  },
  {
    method: "GET",
    path: "/api/analytics",
    desc: "Métricas agregadas.",
    custody: "Sin custodia",
    status: "lite" as const,
  },
  {
    method: "GET",
    path: "/api/tokens",
    desc: "Tokens admitidos / demo.",
    custody: "Sin custodia",
    status: "lite" as const,
  },
];

export default function EnterpriseApiDocsPage() {
  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8 lg:flex-row">
      <aside className="sticky top-4 hidden h-fit w-48 shrink-0 text-sm lg:block">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-rx-accent">Contenido</p>
        <ul className="space-y-1 text-rx-muted">
          <li>
            <a href="#quote" className="hover:text-rx-accent">
              Quote
            </a>
          </li>
          <li>
            <a href="#ejemplo" className="hover:text-rx-accent">
              Ejemplo
            </a>
          </li>
          <li>
            <a href="#tabla" className="hover:text-rx-accent">
              Endpoints
            </a>
          </li>
        </ul>
      </aside>
      <div className="min-w-0 flex-1 space-y-8 text-sm leading-relaxed">
        <header>
          <h1 className="text-2xl font-semibold text-rx-ink">Documentación API</h1>
          <p className="mt-2 text-rx-muted">
            Estilo referencia Stripe/1inch: respuestas JSON, sin custodia. Base URL: la misma instancia Next (`/api/...`).
          </p>
        </header>

        <section id="quote" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg font-medium text-rx-ink">Quote</h2>
          <p className="text-rx-muted">
            <code className="rounded bg-rx-elevated px-1.5 py-0.5 text-rx-accent">GET /api/quote</code> con query params o cuerpo JSON según implementación
            actual del proyecto.
          </p>
        </section>

        <section id="ejemplo" className="scroll-mt-24 space-y-3">
          <h2 className="text-lg font-medium text-rx-ink">Ejemplo request</h2>
          <Card className="border-rx-line bg-rx-canvas/80 font-mono text-xs">
            <CardHeader>
              <CardTitle className="text-sm text-rx-accent">POST /api/quote (body JSON)</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto text-rx-muted">
              <pre className="whitespace-pre text-rx-ink">{`{
  "chainId": "84532",
  "fromToken": "mUSDC",
  "toToken": "mUSDT",
  "amount": "10000000000",
  "slippageBps": 20
}`}</pre>
            </CardContent>
          </Card>
          <Card className="border-rx-line bg-rx-canvas/80 font-mono text-xs">
            <CardHeader>
              <CardTitle className="text-sm text-rx-accent">Response</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto text-rx-muted">
              <pre className="whitespace-pre text-rx-ink">{`{
  "route": ["mUSDC", "mUSDT"],
  "expectedOut": "9992400",
  "priceImpactBps": 4,
  "poolFeeBps": 10,
  "protocolFeeBps": 2,
  "minimumReceived": "9972414",
  "txData": "0x..."
}`}</pre>
            </CardContent>
          </Card>
          <p className="text-xs text-rx-muted">
            Detalle completo en el repositorio: <code className="text-rx-accent">API.md</code> en la raíz del monorepo.
          </p>
        </section>

        <section id="tabla" className="scroll-mt-24">
          <h2 className="mb-3 text-lg font-medium text-rx-ink">Tabla de endpoints</h2>
          <div className="overflow-x-auto rounded-xl border border-rx-line">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-rx-surface/80 text-xs uppercase text-rx-accent">
                <tr>
                  <th className="px-3 py-2">Método</th>
                  <th className="px-3 py-2">Ruta</th>
                  <th className="px-3 py-2">Custodia</th>
                  <th className="px-3 py-2">Estado</th>
                  <th className="px-3 py-2">Notas</th>
                </tr>
              </thead>
              <tbody className="text-rx-muted">
                {ENDPOINTS.map((e) => (
                  <tr key={e.path} className="border-t border-rx-line">
                    <td className="px-3 py-2 font-mono text-rx-ink">{e.method}</td>
                    <td className="px-3 py-2 font-mono text-rx-ink">{e.path}</td>
                    <td className="px-3 py-2">{e.custody}</td>
                    <td className="px-3 py-2 font-mono text-xs text-rx-accent">{e.status}</td>
                    <td className="px-3 py-2">{e.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
