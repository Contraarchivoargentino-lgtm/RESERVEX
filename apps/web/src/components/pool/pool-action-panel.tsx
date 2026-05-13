"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PoolActionPanel({
  poolId,
  poolAddress,
  paused,
}: {
  poolId: string;
  poolAddress: string;
  paused: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2 rounded-xl border border-rx-line bg-rx-canvas/40 p-3">
      <Link href={`/app/swap`}>
        <Button
          size="sm"
          type="button"
          variant="default"
          disabled={paused}
          title={paused ? "Pool pausado en RiskManager" : undefined}
        >
          Swap
        </Button>
      </Link>
      <Link href={`/app/liquidity/add`}>
        <Button size="sm" type="button" variant="outline" disabled={paused} title={paused ? "Pool pausado" : undefined}>
          Agregar liquidez
        </Button>
      </Link>
      <Link href={`/app/arbitrage`}>
        <Button size="sm" type="button" variant="outline">
          Arbitraje / rebalanceo
        </Button>
      </Link>
      <Button type="button" size="sm" variant="ghost" className="font-mono text-[10px]" onClick={() => navigator.clipboard.writeText(poolAddress)}>
        Copiar dirección pool
      </Button>
      <span className="text-[10px] text-rx-muted max-[540px]:hidden">{poolId}</span>
    </div>
  );
}
