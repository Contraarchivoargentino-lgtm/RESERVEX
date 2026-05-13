import { useMemo } from "react";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";

export type ReserveXDeployments = {
  factory: `0x${string}` | undefined;
  router: `0x${string}` | undefined;
  treasury: `0x${string}` | undefined;
  arbExecutor: `0x${string}` | undefined;
  feeManager: `0x${string}` | undefined;
  riskManager: `0x${string}` | undefined;
};

function cleanAddress(value: string | undefined): `0x${string}` | undefined {
  if (!value || value === "0x0000000000000000000000000000000000000000") return undefined;
  return value as `0x${string}`;
}

/** Direcciones desde env; fallback al deployment de la cadena conectada. */
export function useReserveXAddresses(): ReserveXDeployments {
  const dep = useActiveReserveXDeployment();
  return useMemo(
    () => ({
      factory: cleanAddress(process.env.NEXT_PUBLIC_RESERVEX_FACTORY) ?? cleanAddress(dep.contracts.factory as string),
      router: cleanAddress(process.env.NEXT_PUBLIC_RESERVEX_ROUTER) ?? cleanAddress(dep.contracts.router as string),
      treasury: cleanAddress(process.env.NEXT_PUBLIC_RESERVEX_TREASURY) ?? cleanAddress(dep.contracts.treasury as string),
      arbExecutor:
        cleanAddress(process.env.NEXT_PUBLIC_RESERVEX_ARB_EXECUTOR) ??
        cleanAddress(dep.contracts.arbitrageExecutor as string),
      feeManager: cleanAddress(process.env.NEXT_PUBLIC_RESERVEX_FEE_MANAGER) ?? cleanAddress(dep.contracts.feeManager as string),
      riskManager: cleanAddress(process.env.NEXT_PUBLIC_RESERVEX_RISK_MANAGER) ?? cleanAddress(dep.contracts.riskManager as string),
    }),
    [dep],
  );
}
