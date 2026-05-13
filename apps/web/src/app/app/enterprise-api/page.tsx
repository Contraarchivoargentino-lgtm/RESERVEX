import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const endpoints = [
  "GET /api/quote",
  "GET /api/routes",
  "GET /api/pools",
  "GET /api/liquidity",
  "GET /api/arbitrage/opportunities",
  "POST /api/build-swap",
  "POST /api/build-arbitrage",
  "GET /api/treasury",
  "GET /api/risk",
];

export default function EnterpriseApiPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-50">API empresarial</h1>
        <p className="text-sm text-slate-400">Endpoints mock: solo construyen datos; la empresa firma con su wallet o smart account.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Documentación rápida</CardTitle>
          <CardDescription>Integraciones futuras con custodios institucionales separadas del protocolo no custodial.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-slate-300">
          <ul className="list-disc space-y-1 pl-4">
            {endpoints.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          <div>
            <p className="text-xs text-slate-500">Ejemplo quote request</p>
            <pre className="mt-2 overflow-auto rounded-lg border border-white/5 bg-slate-950/60 p-3 text-xs text-slate-100">
{`{
  "chain": "base-testnet",
  "fromToken": "mUSDC",
  "toToken": "mUSDT",
  "amount": "10000",
  "slippageBps": 20
}`}
            </pre>
          </div>
          <div>
            <p className="text-xs text-slate-500">Ejemplo quote response</p>
            <pre className="mt-2 overflow-auto rounded-lg border border-white/5 bg-slate-950/60 p-3 text-xs text-slate-100">
{`{
  "route": ["mUSDC", "mUSDT"],
  "expectedOut": "9992.40",
  "priceImpactBps": 4,
  "poolFeeBps": 10,
  "protocolFeeBps": 2,
  "minimumReceived": "9972.41",
  "txData": "0x..."
}`}
            </pre>
          </div>
          <p className="text-xs text-slate-500">
            API keys mock: planes free / pro / enterprise / market_maker con rate-limit simulado (ver `src/app/api/_lib/api-keys.ts`).
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
