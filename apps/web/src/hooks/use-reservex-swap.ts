"use client";

import { erc20Abi, parseUnits } from "viem";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { getReserveXTokenAddress, getReserveXTokenDecimals, hasGeneratedDeployment } from "@/lib/reservex-deployment";
import { useReserveXAddresses } from "@/hooks/use-reservex-addresses";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";

export type ReserveXWritePhase = "idle" | "preparing" | "waiting-signature" | "pending" | "confirmed" | "failed";

type SwapParams = {
  fromSymbol: string;
  toSymbol: string;
  amountHuman: string;
  minAmountOut: bigint;
  onPhase?: (phase: ReserveXWritePhase) => void;
};

export function useReserveXSwap() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const write = useWriteContract();
  const addresses = useReserveXAddresses();
  const deployment = useActiveReserveXDeployment();

  async function swap({ fromSymbol, toSymbol, amountHuman, minAmountOut, onPhase }: SwapParams) {
    if (!hasGeneratedDeployment(deployment) || !addresses.router || !address || !publicClient) {
      throw new Error("Deploy local no detectado o wallet no conectada.");
    }
    const fromToken = getReserveXTokenAddress(fromSymbol, deployment);
    const toToken = getReserveXTokenAddress(toSymbol, deployment);
    if (!fromToken || !toToken) throw new Error("Token no desplegado.");

    const amountIn = parseUnits(amountHuman || "0", getReserveXTokenDecimals(fromSymbol, deployment));
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 60 * 10);
    const path = [fromToken, toToken] as `0x${string}`[];

    onPhase?.("preparing");
    onPhase?.("waiting-signature");
    const approveHash = await write.writeContractAsync({
      address: fromToken,
      abi: erc20Abi,
      functionName: "approve",
      args: [addresses.router, amountIn],
    });

    onPhase?.("pending");
    const approveReceipt = await publicClient.waitForTransactionReceipt({ hash: approveHash });
    if (approveReceipt.status !== "success") {
      onPhase?.("failed");
      throw new Error("La aprobación ERC20 fue revertida on-chain.");
    }

    onPhase?.("waiting-signature");
    const swapHash = await write.writeContractAsync({
      address: addresses.router,
      abi: RESERVEX_ABIS.reserveXRouter,
      functionName: "swapExactTokensForTokens",
      args: [amountIn, minAmountOut, path, address, deadline],
    });

    onPhase?.("pending");
    const receipt = await publicClient.waitForTransactionReceipt({ hash: swapHash });
    if (receipt.status !== "success") {
      onPhase?.("failed");
      throw new Error("El swap fue revertido on-chain (receipt no exitoso).");
    }
    onPhase?.("confirmed");
    return receipt;
  }

  return { swap, isPending: write.isPending, error: write.error };
}
