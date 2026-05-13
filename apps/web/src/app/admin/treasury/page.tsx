import Link from "next/link";
import { TreasuryOwnedLiquiditySection } from "@/components/treasury/treasury-owned-liquidity-section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { readIndexedState } from "@/lib/indexer-store";
import { buildTreasuryReportFromIndexer, emptyTreasuryReport } from "@/lib/treasury/index";

const FUND_LABEL: Record<string, string> = {
  "0": "Treasury",
  "1": "RiskFund",
  "2": "GrowthFund",
  "3": "GovernanceFund",
};

export default async function AdminTreasuryPage() {
  const indexed = await readIndexedState();
  const events = indexed?.treasuryEvents ?? [];
  const report = indexed
    ? buildTreasuryReportFromIndexer(events as { token?: string; amount?: string; fund?: string }[])
    : emptyTreasuryReport("Sin snapshot del indexer: no hay ingresos atribuibles aquí.");

  const byFund: Record<string, Record<string, bigint>> = { "0": {}, "1": {}, "2": {}, "3": {} };
  for (const e of events) {
    if (!e?.token || e.amount === undefined) continue;
    const fk = String(e.fund ?? "0");
    if (!byFund[fk]) byFund[fk] = {};
    byFund[fk][e.token] = (byFund[fk][e.token] ?? 0n) + BigInt(String(e.amount));
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Tesorería protocolaria</h1>
        <p className="text-sm text-rx-muted">
          Buckets on-chain: Treasury, RiskFund, GrowthFund, GovernanceFund (<code className="font-mono">ReserveXTreasury</code>). Cumulative por
          token según eventos indexados; sin USD ni APY.
        </p>
        <p className="mt-2 text-xs text-rx-accent">
          Vista agregada: <Link href="/admin/economics">Economía</Link> · Docs: <code className="font-mono">docs/TREASURY_POLICY.md</code>
        </p>
      </div>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-sm text-rx-muted">Resumen indexer</CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-rx-muted">
          <div>{report.note}</div>
          <div className="mt-2">Ámbito: {report.dataScope}</div>
          {indexed ? (
            <div className="mt-1">
              Cadena {indexed.chainId} · indexado {indexed.indexedAt}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(byFund).map(([fk, tokens]) => (
          <Card key={fk} className="border-rx-line bg-rx-surface/50">
            <CardHeader>
              <CardTitle className="text-sm text-rx-ink">{FUND_LABEL[fk] ?? `Fund ${fk}`}</CardTitle>
            </CardHeader>
            <CardContent className="font-mono text-xs text-rx-muted">
              {Object.keys(tokens).length === 0 ? (
                "Sin movimientos indexados."
              ) : (
                <ul className="space-y-1">
                  {Object.entries(tokens).map(([sym, amt]) => (
                    <li key={sym}>
                      {sym}: {amt.toString()}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <TreasuryOwnedLiquiditySection />
    </div>
  );
}
