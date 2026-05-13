import { DataSourceBadge } from "@/components/data-source-badge";

export default function DocsEconomicsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-50">Economía</h1>
      <DataSourceBadge kind="documented" />
      <p className="text-sm text-slate-400">Política económica, tasas y tesorería institucional.</p>
      <ul className="list-inside list-disc space-y-2 text-sm text-slate-300">
        <li>
          <code className="rounded bg-black/40 px-1">docs/ECONOMIC_POLICY.md</code>
        </li>
        <li>
          <code className="rounded bg-black/40 px-1">docs/TREASURY_POLICY.md</code>
        </li>
        <li>
          <code className="rounded bg-black/40 px-1">docs/FEE_SECURITY.md</code>
        </li>
      </ul>
    </div>
  );
}
