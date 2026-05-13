import { LiveStatusBoard } from "@/components/operational/live-status-board";

export default function ChainStatusPage() {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">Chain</p>
        <h1 className="text-2xl font-semibold text-slate-50">Estado vivo</h1>
        <p className="text-sm text-slate-400">Misma composición que la vista de demostración en la app.</p>
      </div>
      <LiveStatusBoard variant="embedded" />
    </div>
  );
}
