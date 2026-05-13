"use client";

import { useMemo } from "react";
import { useReadContracts } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { MOCK_POOLS } from "@/lib/mock-data";
import { allowMockData, isOnchainDataMode } from "@/lib/data-source";
import { hasGeneratedDeployment } from "@/lib/reservex-deployment";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";
import { poolsApiKeys } from "@/lib/query/query-keys";
import { STALE } from "@/lib/query/query-config";
import { fetchWithTimeout } from "@/lib/query/fetch-utils";

type ApiPool = {
  id: string;
  address: string;
  token0: string;
  token1: string;
  token0Address?: string;
  token1Address?: string;
  riskCategory?: number;
  feeTotalBps?: number;
};

type Tok = { address: string; decimals: number; symbol: string };

type RiskLetter = "A" | "B" | "C" | "D" | "X";

function riskFromCategory(c?: number): RiskLetter {
  switch (c) {
    case 0:
      return "A";
    case 1:
      return "B";
    case 2:
      return "C";
    case 3:
      return "D";
    default:
      return "A";
  }
}

export function useReserveXPools() {
  const deployment = useActiveReserveXDeployment();
  const localEntries = useMemo(
    () =>
      Object.entries(
        deployment.pools as Record<string, { address: `0x${string}`; token0: string; token1: string }>,
      ),
    [deployment.pools],
  );

  const needApi = isOnchainDataMode() || localEntries.length === 0;

  const bootstrapQ = useQuery({
    queryKey: poolsApiKeys.bootstrap(),
    queryFn: async (): Promise<{ pools: ApiPool[]; tokens: Record<string, Tok> }> => {
      const [poolsR, depR] = await Promise.all([fetchWithTimeout("/api/pools"), fetchWithTimeout("/api/deployment")]);
      const pj = (await poolsR.json()) as { pools?: unknown };
      const dj = (await depR.json()) as { tokens?: unknown };
      return {
        pools: Array.isArray(pj.pools) ? (pj.pools as ApiPool[]) : [],
        tokens: dj.tokens && typeof dj.tokens === "object" ? (dj.tokens as Record<string, Tok>) : {},
      };
    },
    enabled: needApi,
    staleTime: STALE.poolsApi,
  });

  const apiPools = useMemo(() => {
    if (!needApi) return null;
    if (bootstrapQ.isPending && !bootstrapQ.data) return null;
    return bootstrapQ.data?.pools ?? [];
  }, [needApi, bootstrapQ.isPending, bootstrapQ.data]);

  const depTokens = useMemo(() => {
    const base = deployment.tokens as Record<string, Tok>;
    if (!needApi || !bootstrapQ.data?.tokens || Object.keys(bootstrapQ.data.tokens).length === 0) return base;
    return { ...base, ...bootstrapQ.data.tokens };
  }, [deployment.tokens, needApi, bootstrapQ.data?.tokens]);

  const poolEntries = useMemo(() => {
    if (needApi) {
      if (!apiPools) return [];
      if (!apiPools.length) return [];
      return apiPools.map((p) => {
        const t0 = (p.token0Address ?? p.token0) as `0x${string}`;
        const t1 = (p.token1Address ?? p.token1) as `0x${string}`;
        return [p.id, { address: p.address as `0x${string}`, token0: t0, token1: t1 }] as const;
      });
    }
    return localEntries;
  }, [needApi, apiPools, localEntries]);

  const poolReadContracts = useMemo(
    () =>
      poolEntries.map(([, pool]) => ({
        address: pool.address,
        abi: RESERVEX_ABIS.reserveXPool,
        functionName: "getReserves" as const,
      })),
    [poolEntries],
  );

  const tokenByAddress = useMemo(() => {
    return Object.values(depTokens).reduce<Record<string, { symbol: string; decimals: number }>>((acc, token) => {
      acc[token.address.toLowerCase()] = { symbol: token.symbol, decimals: token.decimals };
      return acc;
    }, {});
  }, [depTokens]);

  const canUseContracts = hasGeneratedDeployment(deployment) && poolEntries.length > 0;

  const reserves = useReadContracts({
    contracts: poolReadContracts,
    query: { enabled: canUseContracts && poolReadContracts.length > 0 },
  });

  const pools = useMemo(() => {
    if (!canUseContracts) {
      if (!allowMockData()) return [];
      return MOCK_POOLS.map((p) => ({ ...p, source: "mock" as const }));
    }
    return poolEntries.map(([id, pool], idx) => {
      const reserve = reserves.data?.[idx]?.result as readonly [bigint, bigint] | undefined;
      const apiMeta = needApi ? apiPools?.find((ap) => ap.id === id) : undefined;
      const feeBps = typeof apiMeta?.feeTotalBps === "number" ? apiMeta.feeTotalBps : 10;
      return {
        id,
        address: pool.address,
        token0: tokenByAddress[pool.token0.toLowerCase()] ?? { symbol: pool.token0.slice(0, 8), decimals: 18 },
        token1: tokenByAddress[pool.token1.toLowerCase()] ?? { symbol: pool.token1.slice(0, 8), decimals: 18 },
        reserve0: reserve?.[0]?.toString() ?? "0",
        reserve1: reserve?.[1]?.toString() ?? "0",
        tvlUsd: "on-chain",
        volume24hUsd: "indexer",
        feeBps,
        aprEst: "—",
        risk: riskFromCategory(apiMeta?.riskCategory),
        source: "contract" as const,
      };
    });
  }, [canUseContracts, poolEntries, reserves.data, tokenByAddress, needApi, apiPools]);

  const isHydrating = Boolean(needApi && apiPools === null);
  const isLoadingReserves = Boolean(canUseContracts && reserves.isPending);

  return {
    pools,
    canUseContracts,
    isLoading: isHydrating || isLoadingReserves,
    isHydrating,
    error: reserves.error,
  };
}
