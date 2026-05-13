"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ContractEntry } from "@/components/chain-contracts-table";
import { rpcHealthFromChainStatusPayload } from "@/lib/data-source";

export type ChainOpsChainStatus = {
  blockNumber?: string;
  gasPriceWei?: string;
  chainId?: number;
  rpcUrl?: string | null;
  error?: string;
  message?: string;
};

export type ChainOpsDeployment = {
  path?: string;
  chainId?: number;
  network?: string;
  contracts?: Record<string, string>;
  tokens?: Record<string, { address: string; symbol: string; decimals: number }>;
  pools?: Record<string, { address: string; riskCategory: number }>;
  error?: string;
};

export function useChainOpsSnapshot() {
  const [rpcLive, setRpcLive] = useState<ChainOpsChainStatus | null>(null);
  const [deployment, setDeployment] = useState<ChainOpsDeployment | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | undefined>(undefined);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, dRes] = await Promise.all([fetch("/api/chain-status"), fetch("/api/deployment")]);
      const cj = await cRes.json();
      setRpcLive({
        blockNumber: cj.blockNumber,
        gasPriceWei: cj.gasPriceWei,
        chainId: cj.chainId,
        rpcUrl: cj.rpcUrl,
        error: cj.error ?? cj.message,
        message: cj.message,
      });
      const dj = await dRes.json();
      if (dj.error) {
        setDeployment({ error: dj.error });
      } else {
        setDeployment({
          path: dj.path,
          chainId: dj.chainId as number | undefined,
          network: dj.network as string | undefined,
          contracts: dj.contracts ?? {},
          tokens: dj.tokens ?? {},
          pools: dj.pools ?? {},
        });
      }
      setLastSyncedAt(new Date().toISOString());
    } catch {
      setRpcLive((s) => ({ ...s, error: "fetch_failed" }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const rpcUrl =
    process.env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL?.trim() || rpcLive?.rpcUrl?.trim() || "";
  const configuredChainId = Number(
    process.env.NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID || (rpcLive?.chainId != null ? String(rpcLive.chainId) : "") || 0,
  );
  const chainIdDisplay = rpcLive?.chainId ?? (configuredChainId > 0 ? configuredChainId : undefined);

  const rpcHealth = rpcHealthFromChainStatusPayload({
    blockNumber: rpcLive?.blockNumber,
    error: rpcLive?.error,
    message: rpcLive?.message,
  });

  const contractEntries: ContractEntry[] = useMemo(() => {
    const c = deployment?.contracts ?? {};
    return Object.entries(c)
      .filter(([, address]) => typeof address === "string" && address.startsWith("0x"))
      .map(([name, address]) => ({ name, address }));
  }, [deployment?.contracts]);

  return {
    rpcLive,
    deployment,
    loading,
    lastSyncedAt,
    load,
    rpcUrl,
    chainIdDisplay,
    rpcHealth,
    contractEntries,
  };
}
