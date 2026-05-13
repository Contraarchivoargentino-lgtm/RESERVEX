"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReserveXTreasuryBalances } from "@/hooks/use-reservex-treasury-balances";
import { DataSourceBadge } from "@/components/data-source-badge";
import { EmptyState } from "@/components/operational/empty-state";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { CHART_PALETTE } from "@/lib/chart-palette";

export function TreasuryDistributionChart() {
  const { balances, canUseContracts, isLoading } = useReserveXTreasuryBalances();

  const pieData = useMemo(() => {
    return balances
      .filter((b) => b.amount !== "0")
      .map((b) => ({
        name: `${b.fund} · ${b.symbol}`,
        value: Number(BigInt(b.amount)),
      }))
      .filter((d) => d.value > 0);
  }, [balances]);

  if (!canUseContracts) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2 text-base">
            Distribución treasury
            <DataSourceBadge kind="unavailable" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState title="Sin balances on-chain">Conectá contratos y tesorería en env / deploy para leer fondos reales.</EmptyState>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Distribución treasury</CardTitle>
        </CardHeader>
        <CardContent className="h-64 animate-pulse rounded-xl bg-rx-line/20" />
      </Card>
    );
  }

  if (pieData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2 text-base">
            Distribución treasury
            <DataSourceBadge kind="onchain" health="warn" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState title="Todos los saldos leídos son cero">Los fondos pueden estar vacíos en esta red o faltan tokens en deployment.</EmptyState>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          Distribución treasury
          <DataSourceBadge kind="onchain" health="ok" title="Proporción por balance en átomos (mismo orden de magnitud)" />
        </CardTitle>
        <p className="text-xs text-rx-muted">Snapshot único; no es serie temporal ni valuación fiat.</p>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              dataKey="value"
              data={pieData}
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={96}
              label={false}
              isAnimationActive={false}
            >
              {pieData.map((_, i) => (
                <Cell key={`${pieData[i]!.name}-${i}`} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(v: number) => [v.toLocaleString(), "átomos"]}
              contentStyle={{
                background: "var(--rx-surface-elevated)",
                border: "1px solid var(--rx-line)",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: "var(--rx-muted)" }} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
