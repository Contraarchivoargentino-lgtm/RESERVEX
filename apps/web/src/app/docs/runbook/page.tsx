import Link from "next/link";
import { DataSourceBadge } from "@/components/data-source-badge";

export default function DocsRunbookPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-50">Runbook</h1>
      <DataSourceBadge kind="documented" />
      <p className="text-sm text-slate-400">
        Procedimientos operativos para cadena, RPC y deployment. Vista web relacionada:{" "}
        <Link href="/chain/runbook" className="text-cyan-300 hover:underline">
          /chain/runbook
        </Link>
        .
      </p>
      <p className="text-sm text-slate-300">
        Archivo principal en repo: <code className="rounded bg-black/40 px-1">docs/CHAIN_RUNBOOK.md</code>
      </p>
    </div>
  );
}
