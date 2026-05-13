"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { RefreshControl } from "@/components/operational/refresh-control";
import Link from "next/link";

type ChainJson = { chainId?: number; blockNumber?: string; error?: string };

export default function EnterpriseStatusPage() {
  const [data, setData] = useState<ChainJson | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/chain-status");
      setData((await r.json()) as ChainJson);
    } catch {
      setData({ error: "fetch_failed" });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const ok = Boolean(data?.blockNumber && !data?.error);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-rx-ink">Estado de plataforma</h1>
          <p className="text-sm text-rx-muted">
            Lectura pública del RPC que usa el servidor Next. No reemplaza un SLA comercial ni monitorización 24/7.
          </p>
          <DataSourceBadge className="mt-2" kind="api" title="GET /api/chain-status" />
        </div>
        <RefreshControl label="Actualizar RPC" loading={loading} onRefresh={() => void load()} />
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">RPC backend (cadena ReserveX)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 font-mono text-sm text-rx-muted">
          <div className="flex flex-wrap gap-2">
            <span className={ok ? "text-emerald-400" : "text-amber-400"}>{ok ? "operativo" : "degradado"}</span>
          </div>
          <div>chainId: {data?.chainId ?? "—"}</div>
          <div>bloque: {data?.blockNumber != null ? `#${BigInt(data.blockNumber).toLocaleString()}` : "—"}</div>
          {data?.error ? <div className="text-rose-400">error: {data.error}</div> : null}
          <Link href="/chain/status" className="inline-block text-rx-accent hover:underline">
            Vista operador completa →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
