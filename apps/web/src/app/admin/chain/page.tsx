import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminChainPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Cadena y despliegue</h1>
        <p className="text-sm text-rx-muted">
          Panel operativo real en la app usuario: RPC, bytecode y deployment. Esta vista admin enlaza allí para evitar duplicar lecturas mock.
        </p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Chain Ops Dashboard</CardTitle>
          <CardDescription>
            Mismas fuentes que <code className="font-mono text-rx-accent">/api/chain-status</code> y{" "}
            <code className="font-mono text-rx-accent">/api/deployment</code> — sin estado simulado.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-rx-muted">
          <p>
            Incluye verificación de bytecode por contrato, copias rápidas y enlaces a explorer cuando{" "}
            <code className="font-mono">NEXT_PUBLIC_EXPLORER_URL</code> está definido.
          </p>
          <Link href="/app/chain" className={cn(buttonVariants({ variant: "default", size: "sm" }), "inline-flex")}>
            Abrir panel operativo →
          </Link>
          <p className="text-xs">
            Documentación: <Link href="/app/docs" className="text-rx-accent hover:underline">docs rápidas</Link> · archivo{" "}
            <code className="font-mono text-rx-accent">docs/CHAIN_RUNBOOK.md</code> en el repositorio.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
