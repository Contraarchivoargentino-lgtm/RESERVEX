"use client";

import { useEffect, useState } from "react";
import { erc20Abi, parseUnits } from "viem";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { getReserveXTokenDecimals, hasGeneratedDeployment } from "@/lib/reservex-deployment";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";

type PoolRec = { address: `0x${string}`; token0: `0x${string}`; token1: `0x${string}` };
type TokRec = { address: string; decimals: number; symbol: string };

export function useReserveXLiquidity() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const write = useWriteContract();
  const active = useActiveReserveXDeployment();
  const [deploymentPools, setDeploymentPools] = useState<Record<string, PoolRec>>(
    active.pools as Record<string, PoolRec>,
  );
  const [deploymentTokens, setDeploymentTokens] = useState<Record<string, TokRec>>(active.tokens as Record<string, TokRec>);

  useEffect(() => {
    setDeploymentPools(active.pools as Record<string, PoolRec>);
    setDeploymentTokens(active.tokens as Record<string, TokRec>);
  }, [active.pools, active.tokens]);

  useEffect(() => {
    if (Object.keys((active.pools as object) ?? {}).length > 0) return;
    fetch("/api/deployment")
      .then((r) => r.json())
      .then((j) => {
        if (j.pools) setDeploymentPools(j.pools as Record<string, PoolRec>);
        if (j.tokens) setDeploymentTokens(j.tokens as Record<string, TokRec>);
      })
      .catch(() => {});
  }, [active.pools]);

  function getGeneratedPool(poolId: string) {
    return deploymentPools[poolId];
  }

  async function addLiquidity(poolId: string, tokenASymbol: string, tokenBSymbol: string, amountA: string, amountB: string) {
    if (!hasGeneratedDeployment(active) || !address || !publicClient) throw new Error("Deploy local no detectado o wallet no conectada.");
    const pool = getGeneratedPool(poolId);
    if (!pool) throw new Error("Pool no encontrada.");
    const tokenA = deploymentTokens[tokenASymbol as keyof typeof deploymentTokens];
    const tokenB = deploymentTokens[tokenBSymbol as keyof typeof deploymentTokens];
    if (!tokenA || !tokenB) throw new Error("Token no desplegado.");

    const amountAAtomic = parseUnits(amountA || "0", getReserveXTokenDecimals(tokenASymbol, active));
    const amountBAtomic = parseUnits(amountB || "0", getReserveXTokenDecimals(tokenBSymbol, active));
    const amount0 = pool.token0.toLowerCase() === tokenA.address.toLowerCase() ? amountAAtomic : amountBAtomic;
    const amount1 = pool.token0.toLowerCase() === tokenA.address.toLowerCase() ? amountBAtomic : amountAAtomic;

    for (const [token, amt] of [
      [tokenA.address as `0x${string}`, amountAAtomic],
      [tokenB.address as `0x${string}`, amountBAtomic],
    ] as const) {
      const hash = await write.writeContractAsync({
        address: token,
        abi: erc20Abi,
        functionName: "approve",
        args: [pool.address, amt],
      });
      const approveReceipt = await publicClient.waitForTransactionReceipt({ hash });
      if (approveReceipt.status !== "success") {
        throw new Error("La aprobación ERC20 fue revertida on-chain.");
      }
    }

    const hash = await write.writeContractAsync({
      address: pool.address,
      abi: RESERVEX_ABIS.reserveXPool,
      functionName: "addLiquidity",
      args: [address, amount0, amount1, 0n, 0n],
    });
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") {
      throw new Error("addLiquidity revertido on-chain (receipt no exitoso).");
    }
    return receipt;
  }

  async function removeLiquidity(poolId: string, liquidity: bigint) {
    if (!hasGeneratedDeployment(active) || !address || !publicClient) throw new Error("Deploy local no detectado o wallet no conectada.");
    const pool = getGeneratedPool(poolId);
    if (!pool) throw new Error("Pool no encontrada.");
    const hash = await write.writeContractAsync({
      address: pool.address,
      abi: RESERVEX_ABIS.reserveXPool,
      functionName: "removeLiquidity",
      args: [address, liquidity, 0n, 0n],
    });
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") {
      throw new Error("removeLiquidity revertido on-chain (receipt no exitoso).");
    }
    return receipt;
  }

  return { addLiquidity, removeLiquidity, isPending: write.isPending, error: write.error };
}
