"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Row = { t: string; type: string; detail: string };

export default function TxHistoryPage() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    setRows([
      { t: new Date().toISOString(), type: "swap", detail: "mUSDC → mUSDT (mock)" },
      { t: new Date(Date.now() - 3600_000).toISOString(), type: "add_liquidity", detail: "mUSDC/mDAI (mock)" },
      { t: new Date(Date.now() - 86400_000).toISOString(), type: "arb", detail: "spread 12 bps revertido en simulación" },
    ]);
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Historial de transacciones</h1>
        <p className="text-sm text-rx-muted">
          Local / indexer: en MVP se muestran filas demo. Producción: alimentar desde subgraph o indexer (`/api/...`).
        </p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Eventos recientes</CardTitle>
          <CardDescription>Todas las operaciones firman desde tu wallet; ReserveX no custodia.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto font-mono text-xs">
          <table className="w-full min-w-[480px] text-left">
            <thead className="text-rx-accent">
              <tr>
                <th className="py-2 pr-2">Marca de tiempo</th>
                <th className="py-2 pr-2">Tipo</th>
                <th className="py-2">Detalle</th>
              </tr>
            </thead>
            <tbody className="text-rx-muted">
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-rx-line">
                  <td className="py-2 pr-2 align-top text-rx-ink">{r.t}</td>
                  <td className="py-2 pr-2 align-top text-rx-ink">{r.type}</td>
                  <td className="py-2 align-top">{r.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
