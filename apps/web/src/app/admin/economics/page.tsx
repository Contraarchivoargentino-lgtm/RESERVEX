import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminFeeBpsForm } from "@/components/admin-fee-bps-form";
import { IncentivePolicyCard } from "@/components/admin/incentive-policy-card";
import { buildEconomicsSnapshot } from "@/lib/economics/build-economics-snapshot";
import type { LiquidityCampaign } from "@/lib/economics/policy-incentives";
import { feeSplitPercentDisplay } from "@/lib/economics/policy-fees";
import { ARBITRAGE_ON_CHAIN_ACTUAL, ARBITRAGE_TARGET_SPLITS } from "@/lib/economics/policy-arbitrage";
import sampleCampaigns from "@/lib/economics/sample-campaigns.json";

const FUND_NAMES: Record<string, string> = {
  "0": "Treasury",
  "1": "RiskFund",
  "2": "GrowthFund",
  "3": "GovernanceFund",
};

function Badge({ children, variant }: { children: React.ReactNode; variant: "indexer" | "modeled" | "future" | "policy" }) {
  const cls =
    variant === "indexer"
      ? "bg-emerald-500/15 text-emerald-200"
      : variant === "modeled"
        ? "bg-sky-500/15 text-sky-200"
        : variant === "future"
          ? "bg-amber-500/15 text-amber-100"
          : "bg-violet-500/15 text-violet-200";
  return <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cls}`}>{children}</span>;
}

export default async function AdminEconomicsPage() {
  const campaigns = sampleCampaigns as LiquidityCampaign[];
  const snap = await buildEconomicsSnapshot(campaigns);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Economía del protocolo</h1>
        <p className="mt-1 text-sm text-rx-muted">
          Política monetaria y métricas.{" "}
          <Badge variant="indexer">Indexer</Badge> datos on-chain indexados; <Badge variant="modeled">Modelado</Badge> cálculos;
          <Badge variant="policy">Política</Badge> objetivos; <Badge variant="future">Futuro</Badge> sin implementar.
        </p>
        <p className="mt-2 text-xs text-rx-muted">{snap.disclaimer}</p>
        <p className="mt-2 text-xs text-rx-accent">
          API: <Link href="/api/economics/snapshot">/api/economics/snapshot</Link> · Docs en repo:{" "}
          <Link href="/app/docs" className="underline">
            Docs rápidas
          </Link>{" "}
          y <code className="font-mono">docs/ECONOMIC_POLICY.md</code>
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rx-ink">Ingresos protocolarios</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-rx-line bg-rx-surface/50">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                Indexer <Badge variant="indexer">real</Badge>
              </CardTitle>
              <CardDescription>Swaps y eventos tesorería en snapshot.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-rx-muted">
              <div>Swaps indexados: {snap.indexer.swapsCount}</div>
              <div>Depósitos tesorería (eventos): {snap.indexer.treasuryEventsCount}</div>
              {!snap.indexer.present ? <p className="mt-2 text-amber-300">Corré el indexer para poblar métricas.</p> : null}
            </CardContent>
          </Card>
          <Card className="border-rx-line bg-rx-surface/50">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                Por token <Badge variant="indexer">indexer</Badge>
              </CardTitle>
              <CardDescription>Suma de montos en eventos treasury (átomos).</CardDescription>
            </CardHeader>
            <CardContent className="font-mono text-xs text-rx-ink">
              {Object.keys(snap.treasuryReport.protocolRevenueByToken).length === 0 ? (
                <span className="text-rx-muted">—</span>
              ) : (
                <ul className="space-y-1">
                  {Object.entries(snap.treasuryReport.protocolRevenueByToken).map(([t, v]) => (
                    <li key={t}>
                      {t}: {v}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card className="border-rx-line bg-rx-surface/50">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                Productos futuros <Badge variant="future">future</Badge>
              </CardTitle>
              <CardDescription>Listado de pools / fees API / SaaS.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-rx-muted">
              Pool listing: {snap.future.poolListingRevenue ? "previsto (gobernanza)" : "—"} · API billing:{" "}
              {snap.future.apiBilling ? "previsto (off-chain)" : "—"}
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rx-ink">Asignación por fondo (indexer)</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries(snap.treasuryByFund).map(([fk, tokens]) => (
            <Card key={fk} className="border-rx-line bg-rx-surface/50">
              <CardHeader>
                <CardTitle className="text-sm">{FUND_NAMES[fk] ?? `Fund ${fk}`}</CardTitle>
              </CardHeader>
              <CardContent className="font-mono text-xs text-rx-muted">
                {Object.keys(tokens).length === 0 ? "—" : Object.entries(tokens).map(([t, v]) => `${t}: ${v}`).join(" · ")}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rx-ink">Fee policy por lane</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {snap.feeLanes.map((lane) => {
            const pct = feeSplitPercentDisplay(lane.fees);
            return (
              <Card key={lane.lane} className="border-rx-line bg-rx-surface/50">
                <CardHeader>
                  <CardTitle className="text-base">
                    {lane.label} <Badge variant="policy">Solidity: {lane.poolFeeClass}</Badge>
                  </CardTitle>
                  <CardDescription>
                    Total fee: {lane.fees.totalBps} bps — LP/T/R/G: {lane.fees.lpBps}/{lane.fees.treasuryBps}/{lane.fees.riskBps}/
                    {lane.fees.growthBps} bps sobre volumen.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-1 text-sm text-rx-muted">
                  <div>
                    Partes del fee (display): LP {pct.lp}% · Tes. {pct.treasury}% · Riesgo {pct.risk}% · Crecimiento {pct.growth}%
                  </div>
                  <p className="text-xs">{lane.notes}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
        <AdminFeeBpsForm />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rx-ink">Rentabilidad por pool</h2>
        <p className="text-xs text-rx-muted">
          <Badge variant="modeled">Modelado</Badge> Ingreso = depósitos indexados con payer=pool. Coste ≈ presupuesto campañas activas + riesgo
          atribuido. Sin oracle USD.
        </p>
        <div className="overflow-x-auto rounded-lg border border-rx-line">
          <table className="w-full text-left text-xs text-rx-muted">
            <thead className="bg-rx-canvas/80 text-[10px] uppercase text-rx-accent">
              <tr>
                <th className="p-2">Pool</th>
                <th className="p-2">Revenue</th>
                <th className="p-2">Coste</th>
                <th className="p-2">Profit</th>
                <th className="p-2">Vol/TVL bps</th>
                <th className="p-2">Health</th>
              </tr>
            </thead>
            <tbody>
              {snap.poolProfitability.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center">
                    Sin pools en indexer.
                  </td>
                </tr>
              ) : (
                snap.poolProfitability.map((r) => (
                  <tr key={r.poolAddress} className="border-t border-rx-line">
                    <td className="p-2 font-mono text-rx-ink">{r.poolId}</td>
                    <td className="p-2">{r.poolRevenue.toString()}</td>
                    <td className="p-2">{r.poolCost.toString()}</td>
                    <td className="p-2">{r.poolProfit.toString()}</td>
                    <td className="p-2">
                      rev/TVL {r.revenuePerTvlBps} · vol/TVL {r.volumePerTvlBps}
                    </td>
                    <td className="p-2 text-rx-ink">{r.health}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rx-ink">Incentivos (muestra off-chain)</h2>
        <p className="text-xs text-rx-muted">
          <Badge variant="modeled">demo</Badge> Campañas de ejemplo; producción: DB u operaciones con sponsor y KPI.
        </p>
        <ul className="space-y-2 text-sm text-rx-muted">
          {snap.campaigns.map((c) => (
            <li key={c.id} className="rounded border border-rx-line px-3 py-2">
              <span className="font-mono text-rx-ink">{c.id}</span> · pool {c.targetPool} · estado {c.status} · sponsorFunded{" "}
              {c.sponsorFunded ? "sí" : "no"}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rx-ink">API / monetización</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {snap.apiPlans.map((p) => (
            <Card key={p.id} className="border-rx-line bg-rx-surface/50">
              <CardHeader>
                <CardTitle className="text-sm">
                  {p.name} <Badge variant="future">plan</Badge>
                </CardTitle>
                <CardDescription>{p.monthlyNote}</CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-rx-muted">
                <div>Incluye: {p.included.join(", ")}</div>
                <div>Límites: {p.limits.join(", ")}</div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="rounded-lg border border-rx-line bg-rx-canvas/40 p-3">
          <p className="mb-2 text-xs font-semibold text-rx-ink">Métricas demo</p>
          <ul className="space-1 text-xs text-rx-muted">
            {snap.apiMetricsDemo.map((m) => (
              <li key={m.label}>
                {m.label}: <strong className="text-rx-ink">{m.value}</strong>{" "}
                <Badge variant={m.quality === "real" ? "indexer" : m.quality === "lite" ? "modeled" : "future"}>
                  {m.quality}
                </Badge>
                {m.hint ? ` — ${m.hint}` : ""}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rx-ink">Arbitraje: política vs on-chain</h2>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-sm">Objetivo (Retail / Wholesale)</CardTitle>
            <CardDescription>Porcentajes sobre profit bruto — gobernanza futura.</CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-rx-muted space-y-2">
            <div>Retail: {JSON.stringify(ARBITRAGE_TARGET_SPLITS.retail)}</div>
            <div>Wholesale: {JSON.stringify(ARBITRAGE_TARGET_SPLITS.wholesale)}</div>
            <div className="text-violet-200">
              Hoy on-chain: {ARBITRAGE_ON_CHAIN_ACTUAL.description} Destino: {ARBITRAGE_ON_CHAIN_ACTUAL.protocolDestinationFund}.
            </div>
            <div className="font-mono text-rx-ink">
              Ejemplo numérico (profit=1e6 atómico, shareBps=500): protocol→Growth{" "}
              {snap.arbitrageModelExample.onChain.protocolToGrowthFund.toString()} · ejecutor{" "}
              {snap.arbitrageModelExample.onChain.executorKeeps.toString()}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-rx-ink">Incentivos declarados · roadmap StablePool</h2>
        <IncentivePolicyCard campaigns={campaigns} />
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-sm">StablePool (futuro)</CardTitle>
            <CardDescription>Sin despliegue de contrato en este repo; cualquier UI es posición de producto + documentación, no mainnet.</CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-rx-muted">
            Objetivo: mercados con peg mejorado y riesgo acotado — pendiente diseño de gobernanza y límites de riesgo conjuntos con RiskManager.
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <div className="max-h-64 overflow-y-auto rounded-lg border border-rx-line text-xs text-rx-muted">
          <table className="w-full">
            <thead className="sticky top-0 bg-rx-canvas/95 text-[10px] uppercase text-rx-accent">
              <tr>
                <th className="p-2 text-left">Cat.</th>
                <th className="p-2 text-left">Incentivos</th>
                <th className="p-2 text-left">Subsido exp.</th>
                <th className="p-2 text-left">Sponsor</th>
              </tr>
            </thead>
            <tbody>
              {snap.riskPolicySummary.map((r) => (
                <tr key={r.index} className="border-t border-rx-line">
                  <td className="p-2 text-rx-ink">{r.name}</td>
                  <td className="p-2">{r.incentiveEligibility.value ? "sí" : "no"}</td>
                  <td className="p-2">{r.experimentalNoTreasurySubsidyDefault.value ? "sin default" : "—"}</td>
                  <td className="p-2">{r.requiresSponsorForIncentives.value ? "requerido" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
