import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";

export default function ChainRunbookPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Runbook operativo</h1>
        <p className="text-sm text-slate-400">
          Checklist de alto nivel. El detalle vive en Markdown del repositorio (fuente documentada).
        </p>
        <DataSourceBadge className="mt-2" kind="documented" />
      </div>
      <Card className="border-white/10 bg-slate-950/50">
        <CardHeader>
          <CardTitle className="text-base">Ante caída de RPC</CardTitle>
        </CardHeader>
        <CardContent className="list-inside list-decimal space-y-2 text-sm text-slate-300">
          <ol className="list-inside list-decimal space-y-2 pl-2">
            <li>Verificar variables RESERVEX_RPC_URL / INDEXER_RPC_URL en el proceso Next.</li>
            <li>Confirmar cadena Kurtosis: <code className="rounded bg-black/30 px-1">make chain-status</code>.</li>
            <li>Revisar /api/chain-status y /chain/status en la web.</li>
          </ol>
        </CardContent>
      </Card>
      <Card className="border-white/10 bg-slate-950/50">
        <CardHeader>
          <CardTitle className="text-base">Deployment desincronizado</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-300">
          Correr <code className="rounded bg-black/30 px-1">make sync-web-deployments</code> tras deploy de contratos y revisar{" "}
          <code className="rounded bg-black/30 px-1">RESERVEX_DEPLOYMENT_PROFILE</code>.
        </CardContent>
      </Card>
      <p className="text-xs text-slate-500">
        Documento completo: <code className="rounded bg-black/30 px-1">docs/CHAIN_RUNBOOK.md</code> (clonar/abrir en el IDE).
      </p>
      <Link href="/chain/status" className="text-sm text-cyan-300 hover:underline">
        ← Estado vivo
      </Link>
    </div>
  );
}
