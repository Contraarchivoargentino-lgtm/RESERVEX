import type { Address } from "viem";
import type { ReserveXDeploymentSnapshot } from "@/lib/active-deployment";
import { getReserveXTokenAddress } from "@/lib/reservex-deployment";

export function addressesForSymbolPath(symbols: string[], deployment: ReserveXDeploymentSnapshot): Address[] | null {
  const out: Address[] = [];
  for (const s of symbols) {
    const a = getReserveXTokenAddress(s, deployment);
    if (!a) return null;
    out.push(a);
  }
  return out;
}
