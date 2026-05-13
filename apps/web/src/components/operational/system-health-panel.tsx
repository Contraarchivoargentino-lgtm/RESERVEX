"use client";

import { useEffect, useState } from "react";
import { useChainId } from "wagmi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { useDeploymentResolutionWarning } from "@/hooks/use-active-reservex-deployment";
import { deploymentForChainId } from "@/lib/active-deployment";
import { isOnchainDataMode } from "@/lib/data-source";
import Link from "next/link";
import { SystemStatusBar } from "@/components/operational/system-status-bar";

type DeployPayload = {
  path?: string;
  network?: string;
  chainId?: number;
  error?: string;
};

export function NetworkDeploymentStatus() {
  const chainId = useChainId();
  const dep = deploymentForChainId(chainId);
  const warn = useDeploymentResolutionWarning();
  const [deploy, setDeploy] = useState<DeployPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/deployment")
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled) setDeploy(j as DeployPayload);
      })
      .catch(() => {
        if (!cancelled) setDeploy({ error: "fetch_failed" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const net =
    typeof dep === "object" && dep && "network" in dep && typeof (dep as { network?: string }).network === "string"
      ? (dep as { network: string }).network
      : "—";

  return (
    <Card className="rx-terminal-scan border-rx-line bg-rx-surface/45">
      <CardHeader className="pb-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-base text-rx-ink">
          Red y deployment
          <DataSourceBadge kind="api" title="/api/deployment + heurística cliente" />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs text-rx-muted">
        <div>
          <span className="text-rx-muted/90">Wallet → red esperada (cliente):</span>{" "}
          <span className="text-rx-ink">{net}</span> · chainId{" "}
          <span className="font-mono text-rx-ink">{(dep as { chainId?: number }).chainId ?? "—"}</span>
        </div>
        {deploy?.path ? (
          <div>
            <span className="text-rx-muted/90">Archivo deployment (servidor):</span>{" "}
            <span className="break-all font-mono text-rx-ink/95">{deploy.path}</span>
          </div>
        ) : deploy?.error ? (
          <div className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-amber-100">Deployment no cargado: {deploy.error}</div>
        ) : null}
        <div>
          <span className="text-rx-muted/90">Modo datos UI:</span>{" "}
          <span className="text-rx-ink">{isOnchainDataMode() ? "onchain forzado (env)" : "mixto / demo permitido"}</span>
        </div>
        {warn ? <div className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-amber-100">{warn}</div> : null}
        <Link href="/chain/dashboard" className="inline-block font-medium text-rx-accent hover:underline">
          Abrir chain dashboard →
        </Link>
      </CardContent>
    </Card>
  );
}

export function SystemHealthPanel() {
  return (
    <div className="space-y-3">
      <SystemStatusBar />
      <div className="grid gap-3 lg:grid-cols-2">
        <NetworkDeploymentStatus />
        <Card className="rx-terminal-scan border-rx-line bg-rx-surface/45">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-rx-ink">Indexer y API</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-rx-muted">
            <p>
              Estado fino del indexer no está expuesto en un único campo público sin auth. Usá{" "}
              <Link href="/api/analytics" className="font-medium text-rx-accent hover:underline">
                /api/analytics
              </Link>{" "}
              y{" "}
              <Link href="/api/pool-health" className="font-medium text-rx-accent hover:underline">
                /api/pool-health
              </Link>{" "}
              como lecturas de diagnóstico.
            </p>
            <DataSourceBadge kind="documented" title="Feed de actividad requiere pipeline indexer→API" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
