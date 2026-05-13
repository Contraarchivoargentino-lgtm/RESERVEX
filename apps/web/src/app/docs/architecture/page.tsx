import { DataSourceBadge } from "@/components/data-source-badge";

export default function DocsArchitecturePage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-50">Arquitectura</h1>
      <DataSourceBadge kind="documented" />
      <p className="text-sm text-slate-400">
        ReserveX combina contratos Solidity (AMM estilo v2), indexer, API Next/Express, web Wagmi y despliegues generados (
        <code className="rounded bg-black/40 px-1">reservex-deployment-*</code>
        ).
      </p>
      <ul className="list-inside list-disc space-y-2 text-sm text-slate-300">
        <li>
          Perfiles: <code className="rounded bg-black/40 px-1">RESERVEX_DEPLOYMENT_PROFILE=localhost|cdk</code>
        </li>
        <li>
          Vista chain: <code className="rounded bg-black/40 px-1">/chain/dashboard</code>
        </li>
        <li>
          Contexto de producto: <code className="rounded bg-black/40 px-1">docs/PROYECTO_COMPLETO_PARA_GPT.md</code>
        </li>
      </ul>
    </div>
  );
}
