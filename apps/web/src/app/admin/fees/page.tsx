import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FEE_LANES, feeSplitPercentDisplay } from "@/lib/economics/policy-fees";

export default function AdminFeesPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Comisiones</h1>
        <p className="text-sm text-rx-muted">
          Plantillas de producto alineadas a <code className="font-mono">PoolFeeClass</code> y validación del FeeManager (lp+treasury+risk+growth =
          totalBps). No es APY fijo: son bps sobre volumen de swap.
        </p>
        <p className="mt-2 text-xs text-rx-accent">
          Ver también <a href="/admin/economics">Admin · Economía</a> y <code className="font-mono">docs/ECONOMIC_POLICY.md</code>.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {FEE_LANES.map((lane) => {
          const pct = feeSplitPercentDisplay(lane.fees);
          return (
            <Card key={lane.lane} className="border-rx-line bg-rx-surface/50">
              <CardHeader>
                <CardTitle className="text-base">{lane.label}</CardTitle>
                <CardDescription>
                  Clase Solidity: {lane.poolFeeClass}. Fee total: {lane.fees.totalBps} bps ({lane.fees.totalBps / 100}% del notional aprox.).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-rx-muted">
                <div>
                  Reparto (bps sobre volumen): LP {lane.fees.lpBps} · Tes. {lane.fees.treasuryBps} · Riesgo {lane.fees.riskBps} · Crecimiento{" "}
                  {lane.fees.growthBps}
                </div>
                <div>
                  Del fee agregado: LP {pct.lp}% · Tes. {pct.treasury}% · Riesgo {pct.risk}% · Crecimiento {pct.growth}%
                </div>
                <p className="text-xs text-rx-ink/80">{lane.notes}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
