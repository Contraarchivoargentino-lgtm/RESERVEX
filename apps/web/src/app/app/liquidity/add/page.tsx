"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useReserveXLiquidity } from "@/hooks/use-reservex-liquidity";
import { useReserveXPools } from "@/hooks/use-reservex-pools";
import { LiquidityImpactSimulator } from "@/components/liquidity-impact-simulator";
import { NetworkMismatchWarning } from "@/components/network-mismatch-warning";
import { DeploymentMismatchWarning } from "@/components/deployment-mismatch-warning";
import { DataSourceBadge } from "@/components/data-source-badge";
import { TransactionRiskSummary } from "@/components/transaction-risk-summary";
import { UserRejectedRequestError } from "viem";

function AddLiquidityInner() {
  const search = useSearchParams();
  const [poolId, setPoolId] = useState("");
  const [amount0, setAmount0] = useState("1000");
  const [amount1, setAmount1] = useState("1000");
  const [message, setMessage] = useState<string | null>(null);
  const { pools, canUseContracts, isHydrating } = useReserveXPools();
  const liquidity = useReserveXLiquidity();
  const selected = pools.find((p) => p.id === poolId) ?? pools[0];

  useEffect(() => {
    const fromQuery = search.get("pool");
    if (fromQuery && pools.some((p) => p.id === fromQuery)) {
      setPoolId(fromQuery);
      return;
    }
    if (pools[0]?.id && !poolId) setPoolId(pools[0].id);
  }, [pools, poolId, search]);

  async function onAddLiquidity() {
    setMessage(null);
    try {
      if (!canUseContracts) {
        setMessage("No hay pools on-chain disponibles. Revisá deploy, variables de entorno y la red de la wallet.");
        return;
      }
      if (!selected) {
        setMessage("Elegí un pool válido.");
        return;
      }
      const receipt = await liquidity.addLiquidity(poolId, selected.token0.symbol, selected.token1.symbol, amount0, amount1);
      if (receipt.status === "success") {
        setMessage("Liquidez agregada. Transacción confirmada on-chain.");
      } else {
        setMessage("Receipt no exitoso. Revisá el explorador de bloques.");
      }
    } catch (error) {
      if (error instanceof UserRejectedRequestError) {
        setMessage("Transacción rechazada en la wallet.");
        return;
      }
      setMessage(error instanceof Error ? error.message : "No se pudo agregar liquidez.");
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">Liquidez</p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Agregar liquidez</h1>
        <p className="text-sm text-slate-400">Aprueba ambos tokens y depositá en el pool; recibís shares LP (RXLP).</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <DataSourceBadge kind="onchain" title="addLiquidity en contrato pool + approve ERC20" />
        </div>
      </div>

      <NetworkMismatchWarning />
      <DeploymentMismatchWarning />

      <Card className="border-white/10 bg-slate-900/35 shadow-lg shadow-cyan-950/10">
        <CardHeader>
          <CardTitle>Provisioning</CardTitle>
          <CardDescription>Proporción recomendada según reservas actuales; riesgo de pérdida impermanente.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-300">
          <label className="text-xs text-slate-500">Pool</label>
          <select
            className="w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2.5 text-slate-100 outline-none focus:ring-2 focus:ring-cyan-500/30"
            value={poolId}
            onChange={(e) => setPoolId(e.target.value)}
            disabled={isHydrating || pools.length === 0}
          >
            {pools.length === 0 && <option value="">{isHydrating ? "Cargando pools…" : "Sin pools"}</option>}
            {pools.map((p) => (
              <option key={p.id} value={p.id}>
                {p.token0.symbol}/{p.token1.symbol}
              </option>
            ))}
          </select>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs text-slate-500">{selected?.token0.symbol ?? "Token 0"}</label>
              <Input value={amount0} onChange={(e) => setAmount0(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-slate-500">{selected?.token1.symbol ?? "Token 1"}</label>
              <Input value={amount1} onChange={(e) => setAmount1(e.target.value)} />
            </div>
          </div>
          {selected && selected.source === "contract" ? (
            <LiquidityImpactSimulator
              reserve0={selected.reserve0}
              reserve1={selected.reserve1}
              amount0Human={amount0}
              amount1Human={amount1}
              decimals0={selected.token0.decimals}
              decimals1={selected.token1.decimals}
              symbol0={selected.token0.symbol}
              symbol1={selected.token1.symbol}
            />
          ) : null}
          <TransactionRiskSummary
            lines={[
              "Dos firmas de aprobación ERC20 (si allowance insuficiente) y luego addLiquidity.",
              "Revisá pool, montos y red antes de confirmar.",
            ]}
          />
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-amber-100">
            Pérdida impermanente: el valor de la posición puede desviarse vs. mantener los tokens por separado.
          </div>
          {message ? <div className="rounded-lg border border-white/10 bg-slate-900/50 p-3 text-xs text-slate-300">{message}</div> : null}
          <Button
            className="w-full rounded-xl bg-cyan-600 font-semibold hover:bg-cyan-500"
            type="button"
            onClick={() => void onAddLiquidity()}
            disabled={liquidity.isPending || isHydrating || pools.length === 0}
          >
            Aprobar y agregar liquidez
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AddLiquidityPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-400">Cargando formulario de liquidez…</div>}>
      <AddLiquidityInner />
    </Suspense>
  );
}
