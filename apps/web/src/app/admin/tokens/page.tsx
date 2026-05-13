import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const TOKENS = [
  { symbol: "mUSDC", cat: "stablecoin", allowed: true, addr: "0x…" },
  { symbol: "mUSDT", cat: "stablecoin", allowed: true, addr: "0x…" },
  { symbol: "mDAI", cat: "stablecoin", allowed: true, addr: "0x…" },
  { symbol: "mWETH", cat: "bluechip", allowed: true, addr: "0x…" },
  { symbol: "tBRL", cat: "fiat_token_future", allowed: false, addr: "—" },
];

export default function AdminTokensPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Tokens</h1>
        <p className="text-sm text-rx-muted">Listas permitidas, categorías y bloqueos (MVP).</p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Catálogo</CardTitle>
          <CardDescription>Símbolos futuros tARS, tBRL, etc. solo documentados; sin emisión real.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto text-sm">
          <table className="w-full min-w-[520px] text-left">
            <thead className="text-xs uppercase text-rx-accent">
              <tr>
                <th className="py-2">Símbolo</th>
                <th className="py-2">Categoría</th>
                <th className="py-2">Permitido</th>
                <th className="py-2">Contrato</th>
              </tr>
            </thead>
            <tbody className="text-rx-muted">
              {TOKENS.map((t) => (
                <tr key={t.symbol} className="border-t border-rx-line">
                  <td className="py-2 font-mono text-rx-ink">{t.symbol}</td>
                  <td className="py-2">{t.cat}</td>
                  <td className="py-2">{t.allowed ? "sí" : "no"}</td>
                  <td className="py-2 font-mono text-xs">{t.addr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
