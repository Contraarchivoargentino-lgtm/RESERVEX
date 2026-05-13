import { DataSourceBadge } from "@/components/data-source-badge";

export default function DocsSecurityPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-50">Seguridad</h1>
      <DataSourceBadge kind="documented" title="Contenido autoritativo en el repositorio" />
      <p className="text-sm text-slate-400">
        Modelo de amenazas, controles de acceso y prácticas operativas están en Markdown del proyecto. Esta página no sustituye una auditoría
        externa.
      </p>
      <ul className="list-inside list-disc space-y-2 text-sm text-slate-300">
        <li>
          <code className="rounded bg-black/40 px-1">docs/SECURITY_AUDIT.md</code>
        </li>
        <li>
          <code className="rounded bg-black/40 px-1">docs/ACCESS_CONTROL_MATRIX.md</code>
        </li>
        <li>
          <code className="rounded bg-black/40 px-1">docs/RISK_SECURITY.md</code>
        </li>
      </ul>
    </div>
  );
}
