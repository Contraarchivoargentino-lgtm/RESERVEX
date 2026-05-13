"use client";

import { useMemo } from "react";
import { useReadContracts } from "wagmi";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";
import { useReserveXAddresses } from "@/hooks/use-reservex-addresses";
import { hasGeneratedDeployment } from "@/lib/reservex-deployment";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import Link from "next/link";

/**
 * Si el contrato pool es un token LP estándar (ERC20), balanceOf(treasury) son las unidades de LP
 * poseídas por la tesorería en ese pool.
 */
export function TreasuryOwnedLiquiditySection() {
  const dep = useActiveReserveXDeployment();
  const { treasury } = useReserveXAddresses();
  const canUse = hasGeneratedDeployment(dep) && Boolean(treasury);

  const poolEntries = useMemo(
    () =>
      Object.entries(dep.pools as Record<string, { address: `0x${string}` }>).filter(
        ([, p]) => typeof p.address === "string" && p.address.startsWith("0x"),
      ),
    [dep.pools],
  );

  const contracts = useMemo(
    () =>
      poolEntries.map(([, p]) => ({
        address: p.address,
        abi: RESERVEX_ABIS.reserveXPool,
        functionName: "balanceOf" as const,
        args: [treasury!],
      })),
    [poolEntries, treasury],
  );

  const reads = useReadContracts({
    contracts,
    query: { enabled: canUse && Boolean(treasury) && contracts.length > 0 },
  });

  const rows = useMemo(() => {
    return poolEntries.map(([id], idx) => {
      const raw = reads.data?.[idx]?.result as bigint | undefined;
      return { poolId: id, lpBalance: raw?.toString() ?? "0" };
    });
  }, [poolEntries, reads.data]);

  if (!canUse || !treasury) {
    return (
      <Card className="border-rx-line bg-rx-surface/40">
        <CardHeader>
          <CardTitle className="text-base">Liquidez LP poseída por tesorería</CardTitle>
          <CardDescription>No hay treasury/pools en deployment cargado; no detectamos posiciones.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="border-rx-line bg-rx-surface/40">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          Liquidez LP (tesorería)
          <DataSourceBadge kind="onchain" title="balanceOf en contrato pool si el ABI expone ERC20 LP" />
        </CardTitle>
        <CardDescription>
          Unidades de LP por pool para <span className="font-mono text-xs">{treasury}</span>. Ver{" "}
          <Link href="/app/docs" className="text-rx-accent hover:underline">
            docs
          </Link>{" "}
          <code className="font-mono">TREASURY_OWNED_LIQUIDITY</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        {reads.isPending ? <div className="h-16 animate-pulse rounded-lg bg-white/5" /> : null}
        {reads.error ? (
          <p className="text-xs text-amber-200">Lectura balanceOf no disponible o revert en esta red: {reads.error.message}</p>
        ) : null}
        <ul className="space-y-1 font-mono text-xs text-rx-muted">
          {rows.map((r) => (
            <li key={r.poolId} className="flex justify-between gap-2 border-b border-white/5 py-1">
              <span>{r.poolId}</span>
              <span className="text-rx-ink">{r.lpBalance}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
