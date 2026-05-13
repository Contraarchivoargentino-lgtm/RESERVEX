"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataSourceBadge } from "@/components/data-source-badge";

type RuntimePayload = {
  ok: boolean;
  environmentLabel: string;
  disclosure: string;
  timestamp: string;
  warnings: string[];
  errors: string[];
  data: {
    deploymentPath: string;
    rpcUrlSanitized: string | null;
    chainIdExpectedFromEnv: number;
    rpcChainId?: number;
    blockNumber?: string;
    deploymentChainId?: number;
    deploymentNetwork?: string;
    mockAllowed: boolean;
    onchainMode: boolean;
    contractKeys?: number;
    poolKeys?: number;
    tokenKeys?: number;
    routerHasBytecode?: boolean;
  };
};

export function RuntimeTruthPanel({ className }: { className?: string }) {
  const [state, setState] = useState<RuntimePayload | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/runtime")
      .then(async (r) => {
        const j = (await r.json()) as RuntimePayload;
        if (!cancelled) {
          setState(j);
          if (!r.ok) setErr(`HTTP ${r.status}`);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) setErr(e instanceof Error ? e.message : "fetch_failed");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!state && !err) {
    return (
      <Card className={`border-rx-line bg-rx-surface/40 ${className ?? ""}`}>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-rx-ink">Estado de entorno (runtime)</CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-rx-muted">Cargando diagnóstico…</CardContent>
      </Card>
    );
  }

  if (err && !state) {
    return (
      <Card className={`border-rose-500/35 bg-rose-500/10 ${className ?? ""}`}>
        <CardContent className="pt-4 text-xs text-rose-100">No se pudo leer /api/runtime: {err}</CardContent>
      </Card>
    );
  }

  const d = state!.data;

  return (
    <Card className={`rx-terminal-scan border-rx-line bg-rx-surface/45 ${className ?? ""}`}>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base text-rx-ink">Estado de entorno y realidad operativa</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={state!.ok ? "riskA" : "riskX"}>{state!.environmentLabel}</Badge>
          <DataSourceBadge kind="api" title="GET /api/runtime — diagnóstico servidor" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-xs text-rx-muted">
        <p className="text-sm text-rx-ink/95">{state!.disclosure}</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <span className="text-rx-muted">ChainId (env servidor)</span>
            <p className="font-mono text-rx-ink">{d.chainIdExpectedFromEnv}</p>
          </div>
          <div>
            <span className="text-rx-muted">ChainId (RPC)</span>
            <p className="font-mono text-rx-ink">{d.rpcChainId ?? "—"}</p>
          </div>
          <div>
            <span className="text-rx-muted">ChainId (deployment JSON)</span>
            <p className="font-mono text-rx-ink">{d.deploymentChainId ?? "—"}</p>
          </div>
          <div className="sm:col-span-2">
            <span className="text-rx-muted">RPC (sanitizado)</span>
            <p className="font-mono text-rx-ink">{d.rpcUrlSanitized ?? "—"}</p>
          </div>
          <div>
            <span className="text-rx-muted">Bloque</span>
            <p className="font-mono text-rx-ink">{d.blockNumber ? `#${d.blockNumber}` : "—"}</p>
          </div>
          <div className="sm:col-span-2">
            <span className="text-rx-muted">Deployment activo (servidor)</span>
            <p className="break-all font-mono text-[10px] text-rx-ink/90">{d.deploymentPath}</p>
          </div>
          <div>
            <span className="text-rx-muted">Red (JSON)</span>
            <p className="text-rx-ink">{d.deploymentNetwork ?? "—"}</p>
          </div>
          <div>
            <span className="text-rx-muted">Contratos / pools / tokens (keys en JSON)</span>
            <p className="font-mono text-rx-ink">
              {d.contractKeys ?? 0} / {d.poolKeys ?? 0} / {d.tokenKeys ?? 0}
            </p>
          </div>
          <div>
            <span className="text-rx-muted">Router bytecode</span>
            <p className="text-rx-ink">{d.routerHasBytecode == null ? "—" : d.routerHasBytecode ? "ok" : "no"}</p>
          </div>
          <div>
            <span className="text-rx-muted">Mocks UI/API</span>
            <p className="text-rx-ink">{d.mockAllowed ? "permitidos (local)" : "no"}</p>
          </div>
          <div>
            <span className="text-rx-muted">Modo datos</span>
            <p className="text-rx-ink">{d.onchainMode ? "onchain" : "mixto"}</p>
          </div>
        </div>
        {state!.warnings.length ? (
          <div className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-100">
            <p className="font-semibold">Advertencias</p>
            <ul className="list-inside list-disc">
              {state!.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {state!.errors.length ? (
          <div className="rounded border border-rose-500/35 bg-rose-500/10 px-2 py-1 text-rose-100">
            <p className="font-semibold">Errores</p>
            <ul className="list-inside list-disc">
              {state!.errors.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <p className="text-[10px] text-rx-muted">Actualizado según servidor: {state!.timestamp}</p>
      </CardContent>
    </Card>
  );
}
