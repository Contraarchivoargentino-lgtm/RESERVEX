import type { ReserveXDeploymentSnapshot } from "@/lib/active-deployment";

/** Símbolos típicos UI (mocks locales o mapeo a env en mainnet). */
export type ReserveXTokenSymbol = keyof ReserveXDeploymentSnapshot["tokens"] | (string & {});

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

/**
 * Token desde `deployment` o desde env `NEXT_PUBLIC_TOKEN_<SYMBOL>` / `NEXT_PUBLIC_DECIMALS_<SYMBOL>`.
 */
export function getReserveXToken(symbol: string, deployment: ReserveXDeploymentSnapshot) {
  const addr = process.env[`NEXT_PUBLIC_TOKEN_${symbol}`];
  const dec = process.env[`NEXT_PUBLIC_DECIMALS_${symbol}`];
  if (addr && /^0x[a-fA-F0-9]{40}$/.test(addr)) {
    return { address: addr, decimals: Number(dec ?? "18"), symbol };
  }
  return (deployment.tokens as Record<string, { address: string; decimals: number; symbol: string }>)[symbol];
}

export function getReserveXTokenAddress(symbol: string, deployment: ReserveXDeploymentSnapshot): `0x${string}` | undefined {
  const t = getReserveXToken(symbol, deployment);
  const address = t?.address as string | undefined;
  if (!address || address === ZERO_ADDRESS) return undefined;
  return address as `0x${string}`;
}

export function getReserveXTokenDecimals(symbol: string, deployment: ReserveXDeploymentSnapshot): number {
  return getReserveXToken(symbol, deployment)?.decimals ?? 18;
}

export function hasGeneratedDeployment(deployment: ReserveXDeploymentSnapshot): boolean {
  const r = process.env.NEXT_PUBLIC_RESERVEX_ROUTER?.trim();
  if (r && /^0x[a-fA-F0-9]{40}$/.test(r) && r.toLowerCase() !== ZERO_ADDRESS) return true;
  const local = deployment.contracts.router as string;
  return !!local && local !== ZERO_ADDRESS;
}
