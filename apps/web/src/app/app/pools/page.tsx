"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MockPool } from "@/lib/mock-data";
import { formatPoolReservesDisplay } from "@/lib/format-liquidity";
import { ProtocolSkeletonRows } from "@/components/operational/protocol-skeleton-rows";
import { DataSourceBadge } from "@/components/data-source-badge";
import { useReserveXPools } from "@/hooks/use-reservex-pools";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { PoolHealthResult } from "@/lib/pool-health";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { StaleDataWarning } from "@/components/operational/stale-data-warning";
import { SourceExplanationTooltip } from "@/components/operational/source-explanation-tooltip";
import { poolKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

const POOLS_PAGE_SIZE = 15;

function RiskBadge({ risk }: { risk: MockPool["risk"] }) {
  const variant =
    risk === "A" ? "riskA" : risk === "B" ? "riskB" : risk === "C" ? "riskC" : risk === "D" ? "riskD" : "riskX";
  return <Badge variant={variant}>Cat. {risk}</Badge>;
}

export default function PoolsPage() {
  const { pools, canUseContracts, isHydrating, isLoading } = useReserveXPools();
  const [page, setPage] = useState(0);

  const healthQ = useQuery({
    queryKey: poolKeys.health(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/pool-health");
      if (!r.ok) return { pools: [] as PoolHealthResult[], generatedAt: undefined, rpcAvailable: false, errors: [] as string[] };
      return (await r.json()) as {
        pools: PoolHealthResult[];
        generatedAt?: string;
        rpcAvailable?: boolean;
        indexerPresent?: boolean;
        errors?: string[];
      };
    },
    staleTime: STALE.poolHealth,
  });

  const healthById = new Map<string, PoolHealthResult>();
  for (const h of healthQ.data?.pools ?? []) {
    healthById.set(h.poolId, h);
  }

  const showEmpty = !isHydrating && pools.length === 0;

  const pageCount = Math.max(1, Math.ceil(pools.length / POOLS_PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pagedPools = useMemo(
    () => pools.slice(safePage * POOLS_PAGE_SIZE, safePage * POOLS_PAGE_SIZE + POOLS_PAGE_SIZE),
    [pools, safePage],
  );

  useEffect(() => {
    setPage((p) => Math.min(p, Math.max(0, pageCount - 1)));
  }, [pageCount]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">Mercados</p>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Pools</h1>
          <DataSourceBadge kind={canUseContracts ? "onchain" : "api"} title="Reservas on-chain; volumen/APR requieren indexer" />
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-400">
          {canUseContracts
            ? "Reservas y comisiones leídas en vivo desde los contratos ReserveX. Volumen y APR requieren indexer."
            : isHydrating
              ? "Cargando pools desde el servidor…"
              : "Modo demostración: datos de ejemplo. Con deploy + indexer verás liquidez real."}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <LastUpdatedLabel iso={healthQ.data?.generatedAt} />
          <SourceExplanationTooltip label="Salud y score provienen de /api/pool-health (RPC + deployment + indexer opcional).">
            <span className="text-[10px] text-slate-500">Procedencia salud</span>
          </SourceExplanationTooltip>
        </div>
        <StaleDataWarning
          stale={Boolean(healthQ.data && healthQ.data.rpcAvailable === false)}
          className="max-w-2xl"
        >
          RPC del servidor no disponible: columna Salud puede estar incompleta. Revisá env y /app/chain.
        </StaleDataWarning>
      </div>

      {showEmpty && (
        <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/30 px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-200">No hay pools para mostrar</p>
          <p className="mx-auto mt-2 max-w-md text-xs text-slate-500">
            En producción: configurá <code className="rounded bg-black/30 px-1">DATABASE_URL</code>, corrí el indexer y
            asegurate de tener <code className="rounded bg-black/30 px-1">NEXT PUBLIC_RESERVEX_*</code> y tokens en env.
            En local: <code className="rounded bg-black/30 px-1">npm run deploy:local</code> contra Hardhat.
          </p>
        </div>
      )}

      {!showEmpty && (
        <div className="overflow-hidden rounded-2xl border border-white/10 shadow-xl shadow-cyan-950/20">
          <div className="flex items-center gap-2 border-b border-white/5 bg-slate-900/40 px-4 py-2 text-xs text-slate-500">
            {(isHydrating || isLoading) && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                <span>Actualizando datos…</span>
              </>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-950/80 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Par</th>
                  <th className="px-4 py-3">
                    <SourceExplanationTooltip label="Etiqueta compuesta desde riesgo on-chain, reservas y actividad indexada cuando exista.">
                      Salud
                    </SourceExplanationTooltip>
                  </th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">{canUseContracts ? "Liquidez" : "TVL (demo)"}</th>
                  <th className="px-4 py-3">Vol. 24h</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">APR</th>
                  <th className="px-4 py-3">Riesgo</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {isHydrating && <ProtocolSkeletonRows cols={9} rows={4} />}
                {!isHydrating &&
                  pagedPools.map((p) => {
                    const h = healthById.get(p.id);
                    return (
                    <tr key={p.id} className="border-t border-white/5 transition-colors hover:bg-cyan-500/[0.04]">
                      <td className="px-4 py-3 font-medium text-slate-100">
                        <span className="text-cyan-100/90">
                          {p.token0.symbol} <span className="text-slate-600">/</span> {p.token1.symbol}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-300">{h ? h.label : "—"}</td>
                      <td className="px-4 py-3 tabular-nums text-slate-300">{h?.score ?? "—"}</td>
                      <td className="max-w-[14rem] truncate px-4 py-3 text-slate-300" title="">
                        {p.source === "contract"
                          ? formatPoolReservesDisplay(
                              p.reserve0,
                              p.reserve1,
                              p.token0.decimals,
                              p.token1.decimals,
                              p.token0.symbol,
                              p.token1.symbol,
                            )
                          : p.tvlUsd}
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {p.source === "contract" ? "—" : `$${p.volume24hUsd}`}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-slate-300">{(p.feeBps / 100).toFixed(2)}%</td>
                      <td className="px-4 py-3 text-slate-400">{p.aprEst}</td>
                      <td className="px-4 py-3">
                        <RiskBadge risk={p.risk} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          <Link href={`/app/pools/${p.id}`}>
                            <Button variant="ghost" size="sm" className="h-8">
                              Detalle
                            </Button>
                          </Link>
                          <Link href="/app/liquidity/add">
                            <Button size="sm" className="h-8 bg-cyan-600/90 hover:bg-cyan-500">
                              Depositar
                            </Button>
                          </Link>
                          <Link href="/app/liquidity/remove">
                            <Button variant="outline" size="sm" className="h-8 border-white/15">
                              Retirar
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
          {pools.length > POOLS_PAGE_SIZE ? (
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/5 bg-slate-950/40 px-4 py-2 text-xs text-slate-400">
              <span>
                {safePage + 1} / {pageCount} · {pools.length} pools
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 border-white/15"
                disabled={safePage <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Anterior
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 border-white/15"
                disabled={safePage >= pageCount - 1}
                onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              >
                Siguiente
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
