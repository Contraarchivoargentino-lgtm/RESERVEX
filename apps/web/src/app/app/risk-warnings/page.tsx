import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { generateRiskFlags } from "@/lib/risk";
import Link from "next/link";

export default function RiskWarningsPage() {
  const flags = generateRiskFlags();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Advertencias de riesgo</h1>
        <p className="text-sm text-rx-muted">
          Señales automáticas mock sobre pools y liquidez. No sustituye diligencia propia ni asesoramiento financiero.
        </p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Banderas</CardTitle>
          <CardDescription>Generadas con `lib/risk` sobre datos mock u on-chain en evolución.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {flags.length === 0 ? (
            <p className="text-rx-muted">Sin banderas activas en el modelo actual.</p>
          ) : (
            flags.map((f, i) => (
              <div key={i} className="rounded-lg border border-rx-line px-3 py-2 text-rx-muted">
                <span className="font-medium text-rx-ink">[{f.severity}]</span> {f.message}{" "}
                {f.poolId ? <span className="font-mono">· {f.poolId}</span> : null}
              </div>
            ))
          )}
        </CardContent>
      </Card>
      <p className="text-sm text-rx-muted">
        Vista analítica completa: <Link href="/app/risk" className="text-rx-accent hover:underline">ReserveX Risk</Link>.
      </p>
    </div>
  );
}
