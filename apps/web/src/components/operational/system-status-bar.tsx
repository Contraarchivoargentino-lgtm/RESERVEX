"use client";

import { useEffect, useState } from "react";
import { useAccount, useChainId } from "wagmi";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { deploymentForChainId } from "@/lib/active-deployment";
import { useDeploymentResolutionWarning } from "@/hooks/use-active-reservex-deployment";
import { isOnchainDataMode } from "@/lib/data-source";
import { DataSourceBadge } from "@/components/data-source-badge";

type ChainPayload = {
  chainId?: number;
  blockNumber?: string;
  error?: string;
};

export function SystemStatusBar({ className }: { className?: string }) {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const warn = useDeploymentResolutionWarning();
  const dep = deploymentForChainId(chainId);
  const net =
    typeof dep === "object" && dep && "network" in dep && typeof (dep as { network?: string }).network === "string"
      ? `${(dep as { network: string }).network}`
      : `chain ${(dep as { chainId?: number }).chainId ?? "?"}`;

  const [chainApi, setChainApi] = useState<ChainPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/chain-status")
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled) setChainApi(j as ChainPayload);
      })
      .catch(() => {
        if (!cancelled) setChainApi({ error: "fetch_failed" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rpcOk = Boolean(chainApi?.blockNumber && !chainApi?.error);
  const activeNetwork =
    process.env.NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK?.trim() || (isOnchainDataMode() ? "onchain" : "mixto");

  return (
    <div
      className={cn(
        "rx-terminal-scan flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-rx-line bg-rx-surface/55 px-3 py-2 text-[10px] text-rx-muted shadow-rx-soft",
        className,
      )}
    >
      <span className={cn("font-semibold", isConnected ? "text-emerald-300" : "text-amber-200")}>
        {isConnected ? "Wallet conectada" : "Wallet desconectada"}
      </span>
      <span className="text-rx-line">|</span>
      <span>
        Wallet chainId <span className="font-mono text-rx-ink">{chainId}</span>
      </span>
      <span className="text-rx-line">|</span>
      <span className="max-w-[10rem] truncate" title={net}>
        Deploy heurístico: <span className="text-rx-ink">{net}</span>
      </span>
      <span className="text-rx-line">|</span>
      <DataSourceBadge kind="static-doc" title="NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK / wallet" />
      <span className="text-rx-ink/95">{activeNetwork}</span>
      <span className="text-rx-line">|</span>
      <span className={rpcOk ? "font-medium text-emerald-300" : "font-medium text-amber-200"}>RPC API {rpcOk ? "ok" : "falló"}</span>
      {chainApi?.blockNumber ? (
        <>
          <span className="text-rx-line">|</span>
          <span className="font-mono text-rx-ink/95">#{BigInt(chainApi.blockNumber).toLocaleString()}</span>
        </>
      ) : null}
      <span className="text-rx-line">|</span>
      <Link href="/chain/status" className="font-medium text-rx-accent hover:underline">
        Estado
      </Link>
      {warn ? <span className="w-full text-amber-200 lg:w-auto">⚠ {warn}</span> : null}
    </div>
  );
}
