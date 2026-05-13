"use client";

import { useMemo } from "react";
import { useAccount } from "wagmi";
import { useReadContracts } from "wagmi";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useReserveXPools } from "@/hooks/use-reservex-pools";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import type { PoolHealthResult } from "@/lib/pool-health";
import { DataSourceBadge } from "@/components/data-source-badge";
import { poolKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

export function LpCockpitPanel({ showWalletCard = true }: { showWalletCard?: boolean }) {
  const { address, isConnected } = useAccount();
  const { pools } = useReserveXPools();

  const contractPools = useMemo(
    () =>
      pools.flatMap((p) =>
        p.source === "contract" && typeof p.address === "string" && p.address.startsWith("0x")
          ? [{ id: p.id, address: p.address as `0x${string}` }]
          : [],
      ),
    [pools],
  );

  const lpContracts = useMemo(
    () =>
      contractPools.map((row) => ({
        address: row.address,
        abi: RESERVEX_ABIS.reserveXPool,
        functionName: "balanceOf" as const,
        args: [address ?? ("0x0000000000000000000000000000000000000000" as `0x${string}`)],
      })),
    [contractPools, address],
  );

  const lpReads = useReadContracts({
    contracts: lpContracts,
    query: { enabled: Boolean(isConnected && address && lpContracts.length > 0) },
  });

  const healthQ = useQuery({
    queryKey: poolKeys.health(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/pool-health");
      if (!r.ok) return { pools: [] as PoolHealthResult[] };
      return (await r.json()) as { pools: PoolHealthResult[] };
    },
    staleTime: STALE.poolHealth,
  });

  const healthById = useMemo(() => {
    const m = new Map<string, PoolHealthResult>();
    for (const h of healthQ.data?.pools ?? []) m.set(h.poolId, h);
    return m;
  }, [healthQ.data?.pools]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <DataSourceBadge kind="onchain" title="balanceOf en contratos pool del deployment" />
        <DataSourceBadge kind="api" title="Etiqueta de salud desde GET /api/pool-health" />
        <DataSourceBadge kind="estimated" title="Fees e IL no calculados aquí (no inventar)" />
      </div>

      {showWalletCard ? (
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-base">Wallet</CardTitle>
            <CardDescription>{isConnected ? address : "Conectá una wallet para leer saldos LP on-chain."}</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-rx-muted">
            {isConnected ? <p className="font-mono text-xs text-rx-ink">{address}</p> : <p>Usá “Conectar” en la barra superior.</p>}
          </CardContent>
        </Card>
      ) : null}

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Posiciones LP</CardTitle>
          <CardDescription>
            Unidades de share del pool (RXLP). No es valoración fiat. Si el balance es 0, el pool sigue siendo visible para acceder a add/remove.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {lpReads.isPending ? <div className="h-20 animate-pulse rounded-lg bg-rx-line/30" /> : null}
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-rx-accent">
              <tr>
                <th className="py-2">Pool</th>
                <th className="py-2">Balance LP</th>
                <th className="py-2">Salud</th>
                <th className="py-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-rx-muted">
              {contractPools.map((row, idx) => {
                const bal = lpReads.data?.[idx]?.result as bigint | undefined;
                const h = healthById.get(row.id);
                return (
                  <tr key={row.id} className="border-t border-rx-line">
                    <td className="py-2">
                      <Link className="text-rx-accent hover:underline" href={`/app/pools/${encodeURIComponent(row.id)}`}>
                        {row.id}
                      </Link>
                    </td>
                    <td className="py-2 font-mono text-xs">{bal !== undefined ? bal.toString() : "—"}</td>
                    <td className="py-2">{h ? <Badge variant="secondary">{h.label}</Badge> : <span className="text-rx-line">—</span>}</td>
                    <td className="py-2 text-right">
                      <div className="flex flex-wrap justify-end gap-1">
                        <Link
                          href={`/app/liquidity/add?pool=${encodeURIComponent(row.id)}`}
                          className="inline-flex h-7 items-center rounded-md border border-white/20 bg-slate-900/50 px-2 text-xs text-slate-100 hover:bg-white/10"
                        >
                          Agregar
                        </Link>
                        <Link
                          href="/app/liquidity/remove"
                          className="inline-flex h-7 items-center rounded-md px-2 text-xs text-slate-400 hover:bg-white/5 hover:text-slate-200"
                        >
                          Retirar
                        </Link>
                        <Link
                          href="/app/swap"
                          className="inline-flex h-7 items-center rounded-md px-2 text-xs text-slate-400 hover:bg-white/5 hover:text-slate-200"
                        >
                          Swap
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {contractPools.length === 0 ? (
            <p className="text-xs text-rx-muted">
              Sin pools on-chain en este entorno; no hay direcciones de contrato pool para leer LP. Revisá deployment y red.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
