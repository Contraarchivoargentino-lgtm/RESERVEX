"use client";

import { formatUnits } from "viem";
import { useReadContract } from "wagmi";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { DataSourceBadge } from "@/components/data-source-badge";
import { ErrorState } from "@/components/operational/error-state";

export function PoolReservesPanel({
  poolAddress,
  decimals0,
  decimals1,
  symbol0,
  symbol1,
}: {
  poolAddress: `0x${string}`;
  decimals0: number;
  decimals1: number;
  symbol0: string;
  symbol1: string;
}) {
  const { data, isPending, error } = useReadContract({
    address: poolAddress,
    abi: RESERVEX_ABIS.reserveXPool,
    functionName: "getReserves",
  });

  if (error) {
    return <ErrorState title="No se pudieron leer las reservas on-chain">{error.message}</ErrorState>;
  }

  if (isPending || data === undefined) {
    return (
      <div className="space-y-2 rounded-xl border border-rx-line bg-rx-surface/30 p-4">
        <div className="h-4 animate-pulse rounded bg-rx-line/40" />
        <div className="h-4 animate-pulse rounded bg-rx-line/40" />
      </div>
    );
  }

  const [r0, r1] = data as readonly [bigint, bigint];

  return (
    <div className="space-y-2 rounded-xl border border-rx-line bg-rx-surface/40 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <DataSourceBadge kind="onchain" health="ok" />
        <span className="text-xs text-rx-muted">getReserves() vía wallet / RPC público</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-rx-muted">{symbol0}</span>
        <span className="rx-figure font-mono text-rx-ink">{formatUnits(r0, decimals0)}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-rx-muted">{symbol1}</span>
        <span className="rx-figure font-mono text-rx-ink">{formatUnits(r1, decimals1)}</span>
      </div>
    </div>
  );
}
