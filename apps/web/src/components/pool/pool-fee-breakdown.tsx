"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { feeSplitPercentDisplay, getFeeLane, type ProductFeeLane } from "@/lib/economics/policy-fees";
import { DataSourceBadge } from "@/components/data-source-badge";

function laneForRiskCat(cat: number): ProductFeeLane {
  const map: ProductFeeLane[] = ["stable_core", "blue_chip", "experimental", "experimental"];
  return map[Math.min(Math.max(cat, 0), 3)] ?? "stable_core";
}

export function PoolFeeBreakdown({ riskCategory }: { riskCategory: number }) {
  const laneKey = laneForRiskCat(riskCategory);
  const lane = getFeeLane(laneKey);
  const fees = lane?.fees;
  if (!fees) return null;
  const split = feeSplitPercentDisplay(fees);

  return (
    <Card className="border-rx-line bg-rx-surface/50">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-base">Reparto de fees (política)</CardTitle>
          <DataSourceBadge kind="documented" title={`Lane ${lane?.label ?? laneKey} — referencia protocolo`} />
        </div>
        <CardDescription>
          Total {fees.totalBps} bps · LP / Treasury / Risk / Growth — valores modelo alineados a contrato.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2 text-xs text-rx-muted sm:grid-cols-2">
        <div>LP: {split.lp}%</div>
        <div>Treasury: {split.treasury}%</div>
        <div>Risk: {split.risk}%</div>
        <div>Growth: {split.growth}%</div>
        <p className="sm:col-span-2 text-[11px]">{lane?.notes}</p>
      </CardContent>
    </Card>
  );
}

export function poolFeeLaneKey(riskCategory: number): ProductFeeLane {
  return laneForRiskCat(riskCategory);
}
