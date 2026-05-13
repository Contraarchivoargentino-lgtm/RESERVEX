"use client";

import { useMemo, useState } from "react";
import type { PoolFeesBps } from "@/lib/economics/policy-fees";
import { validatePoolFeesBps } from "@/lib/economics/policy-fees";
import { Button } from "@/components/ui/button";

export function AdminFeeBpsForm() {
  const [fees, setFees] = useState<PoolFeesBps>({
    totalBps: 10,
    lpBps: 7,
    treasuryBps: 1,
    riskBps: 1,
    growthBps: 1,
  });
  const validation = useMemo(() => validatePoolFeesBps(fees), [fees]);

  function set<K extends keyof PoolFeesBps>(key: K, v: string) {
    const n = Math.max(0, Math.min(10_000, Number(v.replace(/\D/g, "") || 0)));
    setFees((f) => ({ ...f, [key]: n }));
  }

  return (
    <div className="space-y-3 rounded-lg border border-rx-line bg-rx-canvas/50 p-4">
      <p className="text-sm font-medium text-rx-ink">Simulador FeeManager (validación local)</p>
      <p className="text-xs text-rx-muted">
        Los cambios reales requieren <code className="font-mono">ReserveXFeeManager.setGlobalFees</code> con wallet owner. No se envía tx desde aquí.
      </p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {(["totalBps", "lpBps", "treasuryBps", "riskBps", "growthBps"] as const).map((k) => (
          <label key={k} className="text-xs text-rx-muted">
            {k}
            <input
              className="mt-1 w-full rounded border border-rx-line bg-rx-surface px-2 py-1 font-mono text-rx-ink"
              value={fees[k]}
              inputMode="numeric"
              onChange={(e) => set(k, e.target.value)}
            />
          </label>
        ))}
      </div>
      {validation.ok ? (
        <p className="text-xs text-emerald-400">Distribución válida respecto a suma = totalBps.</p>
      ) : (
        <p className="text-xs text-amber-400">{validation.message}</p>
      )}
      <Button type="button" variant="outline" size="sm" disabled>
        Preparar tx (pendiente integración wagmi admin)
      </Button>
    </div>
  );
}
