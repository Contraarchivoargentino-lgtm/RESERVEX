"use client";

import { cn } from "@/lib/utils";
import type { DataSourceKind, SourceHealth } from "@/lib/data-source";

const KIND_LABEL: Record<DataSourceKind, string> = {
  onchain: "On-chain",
  indexer: "Indexer",
  api: "API",
  "static-doc": "Doc estática",
  estimated: "Estimado",
  documented: "Documentado",
  unavailable: "No disponible",
  future: "Futuro",
};

const KIND_CLASS: Record<DataSourceKind, string> = {
  onchain: "border-rx-accent/40 bg-rx-accent/12 text-rx-ink shadow-sm shadow-black/25",
  indexer: "border-emerald-400/35 bg-emerald-500/10 text-emerald-100 shadow-sm shadow-black/20",
  api: "border-sky-400/35 bg-sky-500/10 text-sky-100 shadow-sm shadow-black/20",
  "static-doc": "border-violet-400/35 bg-violet-500/10 text-violet-100 shadow-sm shadow-black/20",
  estimated: "border-amber-400/35 bg-amber-500/12 text-amber-100 shadow-sm shadow-black/20",
  documented: "border-violet-400/35 bg-violet-500/10 text-violet-100 shadow-sm shadow-black/20",
  unavailable: "border-rx-line bg-rx-surface/90 text-rx-muted shadow-sm shadow-black/15",
  future: "border-amber-400/40 bg-amber-500/10 text-amber-100 shadow-sm shadow-black/20",
};

const HEALTH_DOT: Record<SourceHealth, string> = {
  ok: "bg-emerald-400",
  warn: "bg-amber-400",
  fail: "bg-red-400",
};

export function DataSourceBadge({
  kind,
  health,
  className,
  title,
}: {
  kind: DataSourceKind;
  health?: SourceHealth;
  className?: string;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        KIND_CLASS[kind],
        className,
      )}
    >
      {health ? <span className={cn("h-1.5 w-1.5 rounded-full", HEALTH_DOT[health])} aria-hidden /> : null}
      {KIND_LABEL[kind]}
    </span>
  );
}
