"use client";

import { memo, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export type ReservesBarRow = { name: string; reservaToken0: number };

function DashboardReservesBarChartInner({ data }: { data: ReservesBarRow[] }) {
  const chartData = useMemo(() => data, [data]);
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
        <XAxis dataKey="name" tick={{ fill: "var(--rx-muted)", fontSize: 11 }} interval={0} angle={-12} textAnchor="end" height={48} />
        <YAxis tick={{ fill: "var(--rx-muted)", fontSize: 11 }} />
        <Tooltip
          contentStyle={{
            background: "var(--rx-surface-elevated)",
            border: "1px solid var(--rx-line)",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Bar dataKey="reservaToken0" fill="var(--rx-accent)" name="Reserva token0 (u.)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export const DashboardReservesBarChart = memo(DashboardReservesBarChartInner);
