import Link from "next/link";

export default function DocsHomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-50">Documentación ReserveX</h1>
        <p className="mt-2 text-sm text-slate-400">
          Índice público. El contenido normativo detallado está en Markdown bajo <code className="rounded bg-black/40 px-1">docs/</code> en el
          repositorio (fuente documentada).
        </p>
      </div>
      <ul className="space-y-3 text-sm">
        <li className="rounded-lg border border-white/10 bg-slate-950/60 px-4 py-3">
          <Link href="/docs/api" className="font-medium text-cyan-300 hover:underline">
            API
          </Link>
          <p className="mt-1 text-slate-500">Endpoints Next <code className="font-mono text-xs">/api/*</code> y servicio Express.</p>
        </li>
        <li className="rounded-lg border border-white/10 bg-slate-950/60 px-4 py-3">
          <Link href="/docs/security" className="font-medium text-cyan-300 hover:underline">
            Seguridad
          </Link>
          <p className="mt-1 text-slate-500">Ver <code className="font-mono text-xs">docs/SECURITY_AUDIT.md</code>, matriz de acceso.</p>
        </li>
        <li className="rounded-lg border border-white/10 bg-slate-950/60 px-4 py-3">
          <Link href="/docs/economics" className="font-medium text-cyan-300 hover:underline">
            Economía
          </Link>
          <p className="mt-1 text-slate-500">Política y parámetros: <code className="font-mono text-xs">docs/ECONOMIC_POLICY.md</code>.</p>
        </li>
        <li className="rounded-lg border border-white/10 bg-slate-950/60 px-4 py-3">
          <Link href="/docs/runbook" className="font-medium text-cyan-300 hover:underline">
            Runbook
          </Link>
          <p className="mt-1 text-slate-500">Operación de cadena: <code className="font-mono text-xs">docs/CHAIN_RUNBOOK.md</code>.</p>
        </li>
        <li className="rounded-lg border border-white/10 bg-slate-950/60 px-4 py-3">
          <Link href="/docs/architecture" className="font-medium text-cyan-300 hover:underline">
            Arquitectura
          </Link>
          <p className="mt-1 text-slate-500">Visión de sistema y perfiles de deployment.</p>
        </li>
      </ul>
    </div>
  );
}
