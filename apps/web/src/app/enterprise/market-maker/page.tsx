"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataSourceBadge } from "@/components/data-source-badge";
import { Badge } from "@/components/ui/badge";
import { allowMockData } from "@/lib/data-source";
import { RefreshControl } from "@/components/operational/refresh-control";
import type { PoolHealthResult } from "@/lib/pool-health";
import { poolKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

const MOCK_DEPTH_EXAMPLE = [
  { pool: "ejemplo", bid: "0.9998", ask: "1.0002", spreadBps: "4" },
] as const;

const MM_STRESS_PAGE = 8;

export default function MarketMakerPage() {
  const mockDepthAllowed = allowMockData();
  const [stressPage, setStressPage] = useState(0);

  const ph = useQuery({
    queryKey: poolKeys.health(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/pool-health");
      if (!r.ok) return { pools: [] as PoolHealthResult[], rpcAvailable: false };
      return (await r.json()) as { pools: PoolHealthResult[]; rpcAvailable?: boolean };
    },
    staleTime: STALE.poolHealth,
  });

  const pools = useMemo(() => ph.data?.pools ?? [], [ph.data?.pools]);
  const imbalancedAll = useMemo(
    () => pools.filter((p) => p.label === "Imbalanced" || p.label === "HighRisk"),
    [pools],
  );
  const stressPageCount = Math.max(1, Math.ceil(imbalancedAll.length / MM_STRESS_PAGE));
  const stressSafePage = Math.min(stressPage, stressPageCount - 1);
  const imbalanced = useMemo(
    () => imbalancedAll.slice(stressSafePage * MM_STRESS_PAGE, stressSafePage * MM_STRESS_PAGE + MM_STRESS_PAGE),
    [imbalancedAll, stressSafePage],
  );
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  useEffect(() => {
    setStressPage((p) => Math.min(p, Math.max(0, stressPageCount - 1)));
  }, [stressPageCount]);

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Market maker / liquidez</h1>
        <p className="text-sm text-rx-muted">
          Consola operativa: endpoints reales y salud de pools. Profundidad de libro no está modelada on-chain en esta build.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <DataSourceBadge kind="api" title="pool-health + APIs enterprise documentadas" />
          <Badge variant={ph.data?.rpcAvailable === false ? "riskX" : "riskA"}>
            RPC: {ph.data?.rpcAvailable === false ? "limitado" : ph.data?.rpcAvailable ? "ok" : "—"}
          </Badge>
          <RefreshControl label="Refresh" loading={ph.isFetching} onRefresh={() => void ph.refetch()} />
        </div>
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold text-rx-ink">1. Estado de red y salud</h2>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => void copy(`${origin}/api/pool-health`)}>
            Copiar GET /api/pool-health
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => void copy(`${origin}/api/arbitrage/opportunities`)}>
            Copiar GET /api/arbitrage/opportunities
          </Button>
          <Link href="/app/live-status">
            <Button type="button" size="sm" variant="outline">
              Live status
            </Button>
          </Link>
          <Link href="/enterprise/docs">
            <Button type="button" size="sm" variant="ghost">
              Docs API
            </Button>
          </Link>
        </div>
      </section>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">2. Pools con stress (desbalance / riesgo)</CardTitle>
          <CardDescription>Fuente: motor pool-health (snapshot).</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto text-sm">
          {imbalanced.length === 0 ? (
            <p className="text-rx-muted">Sin pools marcados como Imbalanced/HighRisk en esta lectura, o datos no disponibles.</p>
          ) : (
            <table className="w-full text-left">
              <thead className="text-xs uppercase text-rx-accent">
                <tr>
                  <th className="py-2">Pool</th>
                  <th className="py-2">Label</th>
                  <th className="py-2">Score</th>
                </tr>
              </thead>
              <tbody className="text-rx-muted">
                {imbalanced.map((p) => (
                  <tr key={p.poolId} className="border-t border-rx-line">
                    <td className="py-2">
                      <Link className="text-rx-accent hover:underline" href={`/app/pools/${encodeURIComponent(p.poolId)}`}>
                        {p.poolId}
                      </Link>
                    </td>
                    <td className="py-2">{p.label}</td>
                    <td className="py-2 tabular-nums">{p.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {imbalancedAll.length > MM_STRESS_PAGE ? (
            <div className="mt-3 flex flex-wrap items-center justify-end gap-2 text-xs text-rx-muted">
              <span>
                {stressSafePage + 1} / {stressPageCount}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={stressSafePage <= 0}
                onClick={() => setStressPage((p) => Math.max(0, p - 1))}
              >
                Anterior
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={stressSafePage >= stressPageCount - 1}
                onClick={() => setStressPage((p) => Math.min(stressPageCount - 1, p + 1))}
              >
                Siguiente
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base flex flex-wrap items-center gap-2">
            3. Profundidad (layout de ejemplo)
            <DataSourceBadge kind={mockDepthAllowed ? "unavailable" : "future"} title="Sin feed de libro centralizado en prod" />
          </CardTitle>
          <CardDescription>
            {mockDepthAllowed
              ? "Solo visible con mocks permitidos: filas ilustrativas, no producción."
              : "En modo datos reales no mostramos profundidad simulada."}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {mockDepthAllowed ? (
            <table className="w-full text-left text-sm text-rx-muted">
              <thead className="text-xs uppercase text-rx-accent">
                <tr>
                  <th className="py-2">Pool</th>
                  <th className="py-2">Bid</th>
                  <th className="py-2">Ask</th>
                  <th className="py-2">Spread (bps)</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_DEPTH_EXAMPLE.map((r) => (
                  <tr key={r.pool} className="border-t border-rx-line">
                    <td className="py-2 font-mono text-rx-ink">{r.pool}</td>
                    <td className="py-2">{r.bid}</td>
                    <td className="py-2">{r.ask}</td>
                    <td className="py-2">{r.spreadBps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-rx-muted">
              Integración futura: order book off-chain o snapshots documentados. Usá /api/pool-health y pools on-chain para decisiones de
              inventario.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">4. Referencias rápidas</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2 text-sm">
          <Link href="/app/arbitrage" className="text-rx-accent hover:underline">
            Convergencia / arbitraje
          </Link>
          <span className="text-rx-line">·</span>
          <Link href="/app/risk" className="text-rx-accent hover:underline">
            Riesgo
          </Link>
          <span className="text-rx-line">·</span>
          <Link href="/app/terminal" className="text-rx-accent hover:underline">
            Terminal
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
