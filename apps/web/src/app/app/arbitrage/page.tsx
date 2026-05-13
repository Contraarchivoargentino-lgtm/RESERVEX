"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildArbitrageTx, type ArbOpportunity } from "@/lib/engines/arbitrage-engine";
import { ArbitrageStabilityCard } from "@/components/arbitrage/arbitrage-stability-card";
import { ArbitrageOpportunityTable } from "@/components/arbitrage/arbitrage-opportunity-table";
import { ArbitrageProfitBreakdown } from "@/components/arbitrage/arbitrage-profit-breakdown";
import { ArbitrageRiskSummary } from "@/components/arbitrage/arbitrage-risk-summary";
import { RebalanceImpactCard } from "@/components/arbitrage/rebalance-impact-card";
import { EmptyState } from "@/components/operational/empty-state";
import { RefreshControl } from "@/components/operational/refresh-control";
import { arbitrageKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

type ArbPayload = {
  source?: string;
  disclaimer?: string;
  opportunities?: ArbOpportunity[];
  latestBlock?: string | number;
  generatedAt?: string;
  error?: string;
  message?: string;
  httpStatus: number;
};

export default function ArbitragePage() {
  const { isConnected } = useAccount();
  const [mode, setMode] = useState<"retail" | "wholesale">("retail");
  const [selected, setSelected] = useState<ArbOpportunity | undefined>(undefined);
  const [minProfit, setMinProfit] = useState("5");
  const [routeJson, setRouteJson] = useState("{}");

  const q = useQuery({
    queryKey: arbitrageKeys.opportunities(),
    queryFn: async () => {
      const r = await fetchWithTimeout("/api/arbitrage/opportunities");
      const j = (await r.json()) as Omit<ArbPayload, "httpStatus">;
      return {
        ...j,
        opportunities: Array.isArray(j.opportunities) ? j.opportunities : [],
        httpStatus: r.status,
      } satisfies ArbPayload;
    },
    staleTime: STALE.arbitrage,
  });

  const opportunities = useMemo(() => q.data?.opportunities ?? [], [q.data]);
  const source = q.data?.source ?? "—";
  const disclaimer = q.data?.disclaimer ?? "";
  const httpStatus = q.data?.httpStatus ?? 0;

  useEffect(() => {
    if (selected) return;
    if (opportunities[0]) setSelected(opportunities[0]);
  }, [opportunities, selected]);

  const filtered = useMemo(() => {
    const min = Number(minProfit);
    const thr = Number.isFinite(min) ? min : 5;
    return opportunities.filter((o) => o.spreadBps >= thr);
  }, [opportunities, minProfit]);

  const executeEnabled =
    isConnected &&
    Boolean(selected) &&
    selected!.executableOnChain &&
    selected!.poolBuyAddress &&
    selected!.poolSellAddress;

  const displayList = filtered.length > 0 ? filtered : opportunities;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">Estabilidad</p>
          <h1 className="text-2xl font-semibold text-slate-50">Arbitraje y rebalanceo</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Señales de divergencia entre pools internos. Métrica principal: basis points (bps), no USD. La ejecución requiere contrato,
            wallet y condiciones on-chain verificadas aparte.
          </p>
        </div>
        <RefreshControl label="Actualizar" loading={q.isFetching} onRefresh={() => void q.refetch()} />
      </div>

      <div className="flex gap-2">
        <Button variant={mode === "retail" ? "default" : "outline"} onClick={() => setMode("retail")}>
          Vista compacta
        </Button>
        <Button variant={mode === "wholesale" ? "default" : "outline"} onClick={() => setMode("wholesale")}>
          Herramientas / JSON
        </Button>
      </div>

      <ArbitrageStabilityCard
        source={source}
        disclaimer={disclaimer}
        generatedAt={q.data?.generatedAt}
        indexerBlock={q.data?.latestBlock}
      >
        {httpStatus >= 400 ? (
          <EmptyState title="Sin oportunidades verificables / indexer incompleto">
            {q.data?.message ?? "La API devolvió un error. En producción sin mock suele faltar indexer con ≥2 pools con reservas."}
          </EmptyState>
        ) : q.isLoading ? (
          <div className="h-40 animate-pulse rounded-xl bg-white/5" />
        ) : (
          <>
            {mode === "retail" && (
              <div className="space-y-4">
                <ArbitrageOpportunityTable opportunities={displayList} selected={selected} onSelect={setSelected} />
                <div className="grid gap-4 lg:grid-cols-2">
                  <ArbitrageProfitBreakdown opportunity={selected} />
                  <RebalanceImpactCard opportunity={selected} />
                </div>
                <ArbitrageRiskSummary opportunity={selected} />
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label className="text-xs text-slate-500">Spread mínimo (bps, filtro local)</label>
                    <Input value={minProfit} onChange={(e) => setMinProfit(e.target.value)} className="mt-1 max-w-xs" />
                  </div>
                  <Button
                    className="mt-5"
                    disabled={!executeEnabled}
                    title={
                      !isConnected
                        ? "Conectá wallet"
                        : !selected?.executableOnChain
                          ? "Ejecución no habilitada en esta build (solo informativo)."
                          : undefined
                    }
                    onClick={() => {
                      /* placeholder: ejecución real vía executor documentado */
                    }}
                  >
                    Ejecutar ruta (deshabilitado salvo condiciones documentadas)
                  </Button>
                </div>
              </div>
            )}

            {mode === "wholesale" && (
              <div className="space-y-4 text-sm text-slate-300">
                <ArbitrageOpportunityTable opportunities={displayList} selected={selected} onSelect={setSelected} />
                <div className="grid gap-4 lg:grid-cols-2">
                  <ArbitrageProfitBreakdown opportunity={selected} />
                  <RebalanceImpactCard opportunity={selected} />
                </div>
                <ArbitrageRiskSummary opportunity={selected} />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setRouteJson(
                      JSON.stringify(
                        {
                          poolBuy: selected?.poolBuyAddress ?? selected?.poolBuy,
                          poolSell: selected?.poolSellAddress ?? selected?.poolSell,
                          tokenStart: selected?.tokenStart,
                          amountIn: "1000000000000",
                          minProfit: "1000000",
                          maxSlippageBps: 50,
                          informationalOnly: true,
                        },
                        null,
                        2,
                      ),
                    )
                  }
                >
                  Generar JSON de ruta (ejemplo)
                </Button>
                <pre className="max-h-64 overflow-auto rounded-lg border border-white/5 bg-slate-950/60 p-3 text-xs text-slate-200">{routeJson}</pre>
                <div>
                  <p className="text-xs text-slate-500">Calldata placeholder (no es una tx firmable)</p>
                  <pre className="mt-1 break-all rounded-lg border border-white/5 bg-slate-950/60 p-2 text-xs">
                    {buildArbitrageTx(selected?.poolBuy ?? "A", selected?.poolSell ?? "B")}
                  </pre>
                </div>
              </div>
            )}
          </>
        )}
      </ArbitrageStabilityCard>
    </div>
  );
}
