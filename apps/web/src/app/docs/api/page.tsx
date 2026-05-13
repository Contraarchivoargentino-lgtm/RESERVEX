import Link from "next/link";
import { DataSourceBadge } from "@/components/data-source-badge";

export default function DocsApiPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-50">API</h1>
      <p className="text-sm text-slate-400">
        ReserveX expone APIs <strong className="text-slate-200">no custodiales</strong>: no firman transacciones por el usuario; entregan cotizaciones,
        rutas y calldata para que una wallet ejecute.
      </p>
      <div className="flex flex-wrap gap-2">
        <DataSourceBadge kind="documented" />
        <DataSourceBadge kind="api" title="Route handlers Next y servicio Express" />
      </div>
      <ul className="list-inside list-disc space-y-2 text-sm text-slate-300">
        <li>
          Documentación interactiva empresa:{" "}
          <Link href="/enterprise/docs" className="text-cyan-300 hover:underline">
            /enterprise/docs
          </Link>
        </li>
        <li>
          Ejemplos REST: <code className="rounded bg-black/40 px-1">GET /api/quote</code>, <code className="rounded bg-black/40 px-1">GET /api/deployment</code>,{" "}
          <code className="rounded bg-black/40 px-1">GET /api/chain-status</code>.
        </li>
        <li>
          Guía extendida en repo: <code className="rounded bg-black/40 px-1">ENTERPRISE_API_GUIDE.md</code>.
        </li>
      </ul>
    </div>
  );
}
