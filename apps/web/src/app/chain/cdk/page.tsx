import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";

export default function ChainCdkPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Polygon CDK / Kurtosis</h1>
        <p className="text-sm text-slate-400">
          ReserveX Chain Devnet se levanta con los scripts del repositorio. Esta pantalla no ejecuta Kurtosis desde el navegador.
        </p>
        <DataSourceBadge className="mt-2" kind="documented" title="Procedimiento en Markdown del repo" />
      </div>
      <Card className="border-white/10 bg-slate-950/50">
        <CardHeader>
          <CardTitle className="text-base">Documentación</CardTitle>
          <CardDescription>Fuentes estáticas en el proyecto</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-300">
          <p>
            En el repo: <code className="rounded bg-black/30 px-1">docs/CDK_DEPLOYMENT.md</code>,{" "}
            <code className="rounded bg-black/30 px-1">docs/RXG_NATIVE_GAS.md</code>, scripts bajo{" "}
            <code className="rounded bg-black/30 px-1">chain/cdk/</code>.
          </p>
          <p>
            Comandos típicos (shell local): <code className="font-mono text-xs">make chain-up</code>,{" "}
            <code className="font-mono text-xs">make chain-status</code>,{" "}
            <code className="font-mono text-xs">make print-l2-rpc</code>.
          </p>
          <Link href="/docs/architecture" className="text-cyan-300 hover:underline">
            Ver arquitectura en /docs →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
