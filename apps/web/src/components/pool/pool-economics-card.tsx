"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import type { PoolHealthResult } from "@/lib/pool-health";
import { diagnosePoolPolicy } from "@/lib/policy";
import { recommendDynamicFee } from "@/lib/policy/fee-recommendations";
import { liquidityEligibilityNote } from "@/lib/policy/liquidity-policy";
import type { OperationalAction } from "@/lib/policy/pool-policy";

const ACTION_ES: Record<OperationalAction, string> = {
  keep: "Mantener",
  monitor: "Monitorear",
  rebalance: "Rebalancear (vía mercado/arbitraje)",
  reduce_incentives: "Reducir incentivos",
  pause: "Evaluar pausa / restricción",
  deprecate: "Documentar sunsetting",
};

export function PoolEconomicsCard({
  health,
  feeTotalBps,
  reserve0,
  reserve1,
  token0Decimals,
  token1Decimals,
  hasActiveCampaign,
  arbitragePressureBps,
}: {
  health: PoolHealthResult;
  feeTotalBps: number;
  reserve0: bigint;
  reserve1: bigint;
  token0Decimals: number;
  token1Decimals: number;
  hasActiveCampaign: boolean;
  arbitragePressureBps?: number;
}) {
  const policy = diagnosePoolPolicy(health.label, health.riskSnapshot.paused, health.riskSnapshot.riskCategory);
  const feeRec = recommendDynamicFee({
    feeTotalBps,
    riskCategory: health.riskSnapshot.riskCategory,
    reserve0,
    reserve1,
    token0Decimals,
    token1Decimals,
    healthLabel: health.label,
    arbitragePressureBps,
  });
  const liq = liquidityEligibilityNote(health.label, hasActiveCampaign);

  return (
    <Card className="border-rx-line bg-rx-surface/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Economía y política (diagnóstico)</CardTitle>
        <CardDescription className="flex flex-wrap gap-2">
          <DataSourceBadge kind="documented" title="Reglas documentales + modelo estimado; sin ejecución on-chain" />
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-xs text-rx-muted">
        <div className="rounded border border-rx-line/60 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rx-accent">Acción sugerida</div>
          <div className="mt-1 text-sm text-rx-ink">{ACTION_ES[policy.action]}</div>
          <p className="mt-1">{policy.summary}</p>
        </div>
        <div className="rounded border border-rx-line/60 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rx-accent">Fee dinámico (recomendación UI)</div>
          <p className="mt-1">
            Actual: {feeRec.currentFeeBps} bps · Recomendado: {feeRec.recommendedFeeBps} bps ({feeRec.source})
          </p>
          <p className="mt-1">{feeRec.reason}</p>
          <p className="mt-1 text-rx-ink/90">{feeRec.expectedEffect}</p>
          {feeRec.riskWarning ? <p className="mt-1 text-amber-200/90">{feeRec.riskWarning}</p> : null}
        </div>
        <div className="rounded border border-rx-line/60 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-rx-accent">Incentivos</div>
          <p className="mt-1">{liq.note}</p>
        </div>
      </CardContent>
    </Card>
  );
}
