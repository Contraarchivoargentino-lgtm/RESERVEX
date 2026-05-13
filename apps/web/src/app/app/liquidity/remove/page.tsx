"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useReserveXLiquidity } from "@/hooks/use-reservex-liquidity";
import { useReserveXPools } from "@/hooks/use-reservex-pools";

export default function RemoveLiquidityPage() {
  const [pct, setPct] = useState(50);
  const [poolId, setPoolId] = useState("");
  const [liquidityAmount, setLiquidityAmount] = useState("0");
  const [message, setMessage] = useState<string | null>(null);
  const { pools, canUseContracts } = useReserveXPools();
  const liquidity = useReserveXLiquidity();
  const activePoolId = poolId || pools[0]?.id || "";

  async function onRemove() {
    setMessage(null);
    try {
      if (!canUseContracts) {
        setMessage("No hay deploy local conectado; retiro real desactivado.");
        return;
      }
      await liquidity.removeLiquidity(activePoolId, BigInt(liquidityAmount || "0"));
      setMessage("Liquidez retirada.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo retirar liquidez.");
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-50">Retirar liquidez</h1>
        <p className="text-sm text-slate-400">Selecciona porcentaje de burn de LP shares.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Retiro proporcional</CardTitle>
          <CardDescription>Simulación UI; valores reales desde balances `balanceOf` en pool LP.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-300">
          <label className="text-xs text-slate-500">Pool</label>
          <select
            className="w-full rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2"
            value={activePoolId}
            onChange={(e) => setPoolId(e.target.value)}
          >
            {pools.map((p) => (
              <option key={p.id} value={p.id}>
                {p.token0.symbol}/{p.token1.symbol}
              </option>
            ))}
          </select>
          <label className="text-xs text-slate-500">Porcentaje ({pct}%)</label>
          <Input type="range" min={1} max={100} value={pct} onChange={(e) => setPct(Number(e.target.value))} />
          <label className="text-xs text-slate-500">LP shares a quemar (unidad atómica)</label>
          <Input value={liquidityAmount} onChange={(e) => setLiquidityAmount(e.target.value)} />
          <div className="rounded-lg border border-white/5 bg-slate-900/40 p-3">
            Tokens a recibir (mock): proporcionales a reservas y supply LP.
          </div>
          {message && <div className="rounded-lg border border-white/10 bg-slate-900/50 p-3 text-xs text-slate-300">{message}</div>}
          <Button className="w-full" variant="destructive" onClick={onRemove} disabled={liquidity.isPending}>
            Retirar liquidez
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
