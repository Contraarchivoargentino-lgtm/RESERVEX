"use client";

import { useMemo } from "react";
import { useReadContracts } from "wagmi";
import { RESERVEX_ABIS } from "@/generated/reservex-local";
import { useReserveXAddresses } from "@/hooks/use-reservex-addresses";
import { hasGeneratedDeployment } from "@/lib/reservex-deployment";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";

const FUNDS = [
  { id: 0, label: "Treasury" },
  { id: 1, label: "RiskFund" },
  { id: 2, label: "GrowthFund" },
  { id: 3, label: "GovernanceFund" },
] as const;

export function useReserveXTreasuryBalances() {
  const addresses = useReserveXAddresses();
  const deployment = useActiveReserveXDeployment();
  const tokenEntries = useMemo(() => Object.entries(deployment.tokens), [deployment.tokens]);
  const treasury = addresses.treasury;
  const canUseContracts = hasGeneratedDeployment(deployment) && Boolean(treasury);

  const { balanceRows, treasuryContracts } = useMemo(() => {
    if (!treasury) {
      return { balanceRows: [] as { symbol: string; fund: string }[], treasuryContracts: [] };
    }
    const balanceRows: { symbol: string; fund: string }[] = [];
    const treasuryContracts = tokenEntries.flatMap(([symbol, token]) => {
      return FUNDS.map((fund) => {
        balanceRows.push({ symbol, fund: fund.label });
        return {
          address: treasury,
          abi: RESERVEX_ABIS.reserveXTreasury,
          functionName: "balanceOfFund" as const,
          args: [token.address as `0x${string}`, fund.id],
        };
      });
    });
    return { balanceRows, treasuryContracts };
  }, [treasury, tokenEntries]);

  const reads = useReadContracts({
    contracts: treasuryContracts,
    query: { enabled: canUseContracts && treasuryContracts.length > 0 },
  });

  const balances = useMemo(() => {
    return balanceRows.map((row, idx) => ({
      symbol: row.symbol,
      fund: row.fund,
      amount: (reads.data?.[idx]?.result as bigint | undefined)?.toString() ?? "0",
    }));
  }, [balanceRows, reads.data]);

  return { balances, canUseContracts, isLoading: reads.isLoading, error: reads.error };
}
