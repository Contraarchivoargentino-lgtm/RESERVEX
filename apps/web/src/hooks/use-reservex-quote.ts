"use client";

import { useMemo } from "react";
import { formatUnits, parseUnits, zeroAddress } from "viem";
import { useReadContract } from "wagmi";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { quoteRoute } from "@/lib/engines/router-engine";
import { getReserveXTokenAddress, getReserveXTokenDecimals, hasGeneratedDeployment } from "@/lib/reservex-deployment";
import { isOnchainDataMode } from "@/lib/data-source";
import { useReserveXAddresses } from "@/hooks/use-reservex-addresses";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";

export function useReserveXQuote(fromSymbol: string, toSymbol: string, amountHuman: string, slippageBps: number) {
  const addresses = useReserveXAddresses();
  const deployment = useActiveReserveXDeployment();
  const fromToken = getReserveXTokenAddress(fromSymbol, deployment);
  const toToken = getReserveXTokenAddress(toSymbol, deployment);
  const fromDecimals = getReserveXTokenDecimals(fromSymbol, deployment);
  const toDecimals = getReserveXTokenDecimals(toSymbol, deployment);
  const amountIn = useMemo(() => {
    try {
      return parseUnits(amountHuman || "0", fromDecimals);
    } catch {
      return 0n;
    }
  }, [amountHuman, fromDecimals]);

  const router = addresses.router;
  const canUseContracts = Boolean(hasGeneratedDeployment(deployment) && router && fromToken && toToken && amountIn > 0n);
  const path = useMemo((): `0x${string}`[] => {
    if (!fromToken || !toToken) return [];
    return [fromToken, toToken];
  }, [fromToken, toToken]);

  const realQuote = useReadContract({
    address: router ?? zeroAddress,
    abi: RESERVEX_ABIS.reserveXRouter,
    functionName: "getAmountsOut",
    args: [amountIn, path],
    query: { enabled: canUseContracts },
  });

  const mockQuote = useMemo(() => {
    if (isOnchainDataMode()) return null;
    try {
      return quoteRoute(fromSymbol, toSymbol, parseUnits(amountHuman || "0", fromDecimals).toString(), slippageBps);
    } catch {
      return null;
    }
  }, [amountHuman, fromDecimals, fromSymbol, slippageBps, toSymbol]);

  const lastAmount = Array.isArray(realQuote.data) ? realQuote.data[realQuote.data.length - 1] : undefined;
  const realMinimum = lastAmount ? (lastAmount * BigInt(10_000 - slippageBps)) / 10_000n : undefined;

  return {
    canUseContracts,
    isLoading: realQuote.isLoading,
    error: realQuote.error,
    pathSymbols: [fromSymbol, toSymbol],
    amountIn,
    expectedOutAtomic: lastAmount?.toString() ?? mockQuote?.expectedOut ?? "0",
    expectedOutHuman: lastAmount ? formatUnits(lastAmount, toDecimals) : undefined,
    minimumReceivedAtomic: realMinimum?.toString() ?? mockQuote?.minimumReceived ?? "0",
    minimumReceivedHuman: realMinimum ? formatUnits(realMinimum, toDecimals) : undefined,
    mockQuote,
    path,
  };
}
