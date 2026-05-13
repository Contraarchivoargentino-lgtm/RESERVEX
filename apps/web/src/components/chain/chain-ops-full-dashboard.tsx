"use client";

import { useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChainContractsTable } from "@/components/chain-contracts-table";
import { MetricCard } from "@/components/operational/metric-card";
import { DataSourceBadge } from "@/components/data-source-badge";
import { CopyValueButton } from "@/components/operational/copy-value-button";
import { RefreshControl } from "@/components/operational/refresh-control";
import { ExplorerLink } from "@/components/operational/explorer-link";
import { LastUpdatedLabel } from "@/components/operational/last-updated-label";
import { StaleDataWarning } from "@/components/operational/stale-data-warning";
import { useChainOpsSnapshot } from "@/hooks/use-chain-ops-snapshot";

export function ChainOpsFullDashboard() {
  const {
    rpcLive,
    deployment,
    loading,
    lastSyncedAt,
    load,
    rpcUrl,
    chainIdDisplay,
    rpcHealth,
    contractEntries,
  } = useChainOpsSnapshot();

  const addReserveXChain = useCallback(async () => {
    const ethereum = (window as unknown as { ethereum?: { request: (args: unknown) => Promise<unknown> } }).ethereum;
    if (!ethereum) {
      alert("No hay wallet EIP-1193 detectada. Instalá MetaMask/Rabby o conectá una wallet compatible.");
      return;
    }
    if (!rpcUrl || !chainIdDisplay) {
      alert(
        "Definí NEXT_PUBLIC_RESERVEX_CDK_RPC_URL y NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID, o esperá a que /api/chain-status responda con la red levantada.",
      );
      return;
    }
    await ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: `0x${chainIdDisplay.toString(16)}`,
          chainName: "ReserveX Chain Devnet",
          nativeCurrency: { name: "ReserveX Gas", symbol: "RXG", decimals: 18 },
          rpcUrls: [rpcUrl],
          blockExplorerUrls: process.env.NEXT_PUBLIC_EXPLORER_URL ? [process.env.NEXT_PUBLIC_EXPLORER_URL] : [],
        },
      ],
    });
  }, [rpcUrl, chainIdDisplay]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">ReserveX Chain</p>
          <h1 className="text-2xl font-semibold text-slate-50">Chain Ops Dashboard</h1>
          <p className="text-sm text-slate-400">
            Estado de la red vía RPC del servidor, bytecode de contratos y snapshot de deployment.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <DataSourceBadge kind="api" health={rpcHealth === "ok" ? "ok" : rpcHealth === "warn" ? "warn" : "fail"} />
            <DataSourceBadge kind="onchain" title="Contratos y bytecode verificados contra el mismo RPC" />
          </div>
        </div>
        <RefreshControl onRefresh={() => void load()} loading={loading} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <LastUpdatedLabel iso={lastSyncedAt} />
        <StaleDataWarning stale={Boolean(rpcLive?.error)} className="min-w-[12rem] flex-1">
          Falló la última lectura de estado RPC o deployment. Revisá logs del servidor y variables RESERVEX_*.
        </StaleDataWarning>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={rpcLive?.blockNumber ? "riskA" : "riskX"}>
          {rpcLive?.blockNumber ? "RPC online" : "RPC no verificado"}
        </Badge>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">Chain ID: {chainIdDisplay ?? "sin definir"}</Badge>
          {chainIdDisplay ? <CopyValueButton value={String(chainIdDisplay)} label="Copiar chainId" className="h-8" /> : null}
        </div>
        <Badge variant="secondary">Gas nativo: RXG (devnet)</Badge>
        <Button type="button" size="sm" onClick={() => void addReserveXChain()}>
          Agregar red a wallet
        </Button>
      </div>

      {deployment?.path ? (
        <p className="text-[11px] text-slate-500">
          Archivo deployment (servidor): <span className="font-mono text-slate-400">{deployment.path}</span>
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="RPC URL (público / cliente)"
          value={rpcUrl || "(no configurado en env cliente)"}
          hint={rpcLive?.rpcUrl ? "También reportado por /api/chain-status (servidor)" : undefined}
        />
        <MetricCard
          title="Último bloque"
          value={rpcLive?.blockNumber ? `#${BigInt(rpcLive.blockNumber).toLocaleString()}` : "sin respuesta"}
          hint={
            rpcLive?.error
              ? `Error: ${rpcLive.error}`
              : chainIdDisplay
                ? `chainId ${chainIdDisplay}`
                : "Definí RPC en .env.local"
          }
        />
        <MetricCard title="Gas price" value={rpcLive?.gasPriceWei ? `${rpcLive.gasPriceWei} wei` : "sin respuesta"} />
        <MetricCard title="Contratos desplegados" value={String(Object.keys(deployment?.contracts ?? {}).length)} />
        <MetricCard title="Tokens devnet" value={String(Object.keys(deployment?.tokens ?? {}).length)} />
        <MetricCard title="Pools reales" value={String(Object.keys(deployment?.pools ?? {}).length)} />
      </div>

      <ChainContractsTable entries={contractEntries} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle>Pools desplegados</CardTitle>
            <CardDescription>Pools del JSON de deployment activo en el servidor Next</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-slate-300">
            {Object.entries(deployment?.pools ?? {}).map(([id, pool]) => (
              <div key={id} className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 py-2">
                <a className="text-rx-accent hover:underline" href={`/app/pools/${encodeURIComponent(id)}`}>
                  {id}
                </a>
                <div className="flex items-center gap-2">
                  <span className="font-mono">{pool.address}</span>
                  <ExplorerLink address={pool.address} />
                  <CopyValueButton value={pool.address} label="" className="h-7 px-2" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              Explorer
              <DataSourceBadge kind="static-doc" title="Solo si NEXT_PUBLIC_EXPLORER_URL u homólogos están definidos" />
            </CardTitle>
            <CardDescription>Enlace externo a explorador de bloques, si está configurado.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-rx-muted">
            {process.env.NEXT_PUBLIC_EXPLORER_URL ? (
              <a
                href={process.env.NEXT_PUBLIC_EXPLORER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-rx-accent hover:underline"
              >
                {process.env.NEXT_PUBLIC_EXPLORER_URL}
              </a>
            ) : (
              <span>Blockscout / explorer no configurado en este entorno ({`NEXT_PUBLIC_EXPLORER_URL`}).</span>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tokens devnet</CardTitle>
          <CardDescription>ERC20 del deployment indexado</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto text-sm">
          <table className="min-w-full text-left">
            <thead className="text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Símbolo</th>
                <th className="py-2">Decimales</th>
                <th className="py-2">Dirección</th>
                <th className="py-2">Explorer</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(deployment?.tokens ?? {}).map(([symbol, token]) => (
                <tr key={symbol} className="border-t border-white/5 text-slate-300">
                  <td className="py-2">{symbol}</td>
                  <td className="py-2">{token.decimals}</td>
                  <td className="py-2 font-mono text-xs">{token.address}</td>
                  <td className="py-2">
                    <ExplorerLink address={token.address} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <p className="text-xs text-slate-500">
        Bridge / CDK: ver <a href="/chain/cdk" className="text-rx-accent hover:underline">CDK en cadena</a> y{" "}
        <a href="/docs/runbook" className="text-rx-accent hover:underline">
          runbook
        </a>
        .
      </p>
    </div>
  );
}
