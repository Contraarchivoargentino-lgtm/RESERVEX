"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip, ResponsiveContainer } from "recharts";
import { formatUnits } from "viem";

export function PoolReserveChart({
  reserve0,
  reserve1,
  symbol0,
  symbol1,
  decimals0,
  decimals1,
}: {
  reserve0: bigint;
  reserve1: bigint;
  symbol0: string;
  symbol1: string;
  decimals0: number;
  decimals1: number;
}) {
  const h0 = Number(formatUnits(reserve0, decimals0));
  const h1 = Number(formatUnits(reserve1, decimals1));
  const data = [
    { name: symbol0, amount: h0 },
    { name: symbol1, amount: h1 },
  ];

  return (
    <Card className="border-rx-line bg-rx-surface/50">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-base">Reservas (snapshot)</CardTitle>
          <DataSourceBadge kind="onchain" />
        </div>
        <CardDescription>Sin serie temporal; unidades humanas según decimales del token.</CardDescription>
      </CardHeader>
      <CardContent className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <XAxis dataKey="name" tick={{ fill: "var(--rx-muted)", fontSize: 11 }} />
            <YAxis tick={{ fill: "var(--rx-muted)", fontSize: 11 }} width={56} />
            <RTooltip
              formatter={(v: number) => [v.toLocaleString(), "cantidad"]}
              contentStyle={{
                background: "var(--rx-surface-elevated)",
                border: "1px solid var(--rx-line)",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Bar dataKey="amount" fill="var(--rx-accent)" radius={[4, 4, 0, 0]} name="Reserva" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
