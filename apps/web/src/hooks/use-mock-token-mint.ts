"use client";

import { parseUnits } from "viem";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { getReserveXTokenAddress, getReserveXTokenDecimals, hasGeneratedDeployment } from "@/lib/reservex-deployment";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";

export function useMockTokenMint() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const write = useWriteContract();
  const deployment = useActiveReserveXDeployment();

  async function mint(symbol: string, amountHuman: string, recipient = address) {
    if (!hasGeneratedDeployment(deployment) || !recipient || !publicClient) {
      throw new Error("Deploy local no detectado o wallet no conectada.");
    }
    const token = getReserveXTokenAddress(symbol, deployment);
    if (!token) throw new Error("Token no desplegado.");
    const amount = parseUnits(amountHuman || "0", getReserveXTokenDecimals(symbol, deployment));
    const hash = await write.writeContractAsync({
      address: token,
      abi: RESERVEX_ABIS.mockERC20,
      functionName: "mint",
      args: [recipient, amount],
    });
    return publicClient.waitForTransactionReceipt({ hash });
  }

  return { mint, isPending: write.isPending, error: write.error };
}
