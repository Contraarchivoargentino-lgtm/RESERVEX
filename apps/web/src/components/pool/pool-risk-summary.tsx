"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { PoolHealthResult } from "@/lib/pool-health";
import { DataSourceBadge } from "@/components/data-source-badge";
import { PoolPauseBadge } from "@/components/protocol-defense/pool-pause-badge";

export function PoolRiskSummary({ health }: { health: PoolHealthResult }) {
  const { riskSnapshot } = health;
  return (
    <Card className="border-rx-line bg-rx-surface/50">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-base">Riesgo y límites</CardTitle>
          <DataSourceBadge kind="onchain" title="RiskManager on-chain" />
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-xs text-rx-muted">
        <div className="flex flex-wrap gap-2">
          <PoolPauseBadge paused={riskSnapshot.paused} />
          <Badge variant="secondary">Categoría {riskSnapshot.riskCategory}</Badge>
        </div>
        <div className="font-mono text-rx-ink">maxSwapAmount · {riskSnapshot.maxSwapAmount}</div>
      </CardContent>
    </Card>
  );
}
