"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PoolHealthLabel, PoolHealthResult } from "@/lib/pool-health";
import { DataSourceBadge } from "@/components/data-source-badge";

const LABEL_RING: Record<PoolHealthLabel, string> = {
  Healthy: "ring-emerald-500/30",
  Strategic: "ring-cyan-500/30",
  Underused: "ring-amber-500/30",
  Imbalanced: "ring-orange-500/35",
  HighRisk: "ring-red-500/35",
  DeprecateCandidate: "ring-slate-500/30",
  Unknown: "ring-slate-600/40",
};

export function PoolHealthCard({ health, className }: { health: PoolHealthResult; className?: string }) {
  return (
    <Card className={cn("border-rx-line bg-rx-surface/50", LABEL_RING[health.label], "ring-1", className)}>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">Pool health</CardTitle>
          <Badge variant="secondary" className="font-mono">
            Score {health.score}
          </Badge>
        </div>
        <CardDescription className="flex flex-wrap items-center gap-2">
          <span className="text-rx-ink">{health.label}</span>
          <DataSourceBadge kind="estimated" title="Modelo heurístico on-chain + indexer; no es rating financiero" />
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-xs text-rx-muted">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric k="Imbalance" v={String(health.breakdown.imbalanceRatio)} />
          <Metric k="Profundidad" v={String(health.breakdown.depthScore)} />
          <Metric k="Actividad" v={String(health.breakdown.volumeScore)} />
          <Metric k="Pausa" v={health.riskSnapshot.paused ? "sí" : "no"} />
        </div>
        <p className="text-rx-ink">{health.recommendation}</p>
        <ul className="list-inside list-disc space-y-1">
          {health.criteria.slice(0, 4).map((c) => (
            <li key={c.slice(0, 24)}>{c}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function Metric({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded border border-rx-line/60 px-2 py-1">
      <div className="text-[10px] uppercase tracking-wide text-rx-accent">{k}</div>
      <div className="rx-figure text-rx-ink">{v}</div>
    </div>
  );
}
