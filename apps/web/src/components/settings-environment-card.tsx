"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { uiErrorMessage } from "@/lib/data-source";
import { CopyValueButton } from "@/components/operational/copy-value-button";

type ChainStatus = {
  chainId?: number;
  blockNumber?: string;
  rpcUrl?: string | null;
  error?: string;
  message?: string;
};

export function SettingsEnvironmentCard() {
  const [status, setStatus] = useState<ChainStatus | null>(null);

  useEffect(() => {
    fetch("/api/chain-status")
      .then((r) => r.json())
      .then((j) =>
        setStatus({
          chainId: j.chainId,
          blockNumber: j.blockNumber,
          rpcUrl: j.rpcUrl,
          error: j.error,
          message: j.message,
        }),
      )
      .catch(() => setStatus({ error: "fetch_failed" }));
  }, []);

  const fail = Boolean(status?.error || status?.message);

  return (
    <Card className="border-rx-line bg-rx-surface/50">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Entorno (sin secretos)</CardTitle>
          <DataSourceBadge kind="api" health={fail ? "fail" : "ok"} title="Lectura pública /api/chain-status" />
        </div>
        <CardDescription>
          Datos que el servidor puede exponer sin filtrar claves. Para RPC completo revisá despliegue y variables documentadas en env.example.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-rx-muted">
        {fail ? (
          <p className="text-amber-200/90">{status?.message ?? status?.error ?? uiErrorMessage("generic")}</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>chainId (servidor)</span>
              <span className="font-mono text-rx-ink">{status?.chainId ?? "—"}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>Último bloque</span>
              <span className="font-mono text-rx-ink">{status?.blockNumber ?? "—"}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>RPC URL (si el servidor la devuelve )</span>
              {status?.rpcUrl ? <CopyValueButton value={status.rpcUrl} label="Copiar" className="h-8" /> : <span>—</span>}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
