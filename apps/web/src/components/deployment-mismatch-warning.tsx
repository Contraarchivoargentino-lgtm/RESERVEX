"use client";

import { useChainId } from "wagmi";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";

/** chainId de la wallet vs `deployment.chainId` del snapshot activo. */
export function DeploymentMismatchWarning() {
  const walletChain = useChainId();
  const deployment = useActiveReserveXDeployment();
  const expected = Number(deployment.chainId);
  if (!Number.isFinite(expected) || expected <= 0) return null;
  if (walletChain === expected) return null;
  return (
    <div className="rounded-md border border-red-600/45 bg-red-950/35 px-3 py-2 text-sm text-red-50" role="alert">
      Desajuste de red: el deployment activo es para <strong>chainId {expected}</strong>, pero la wallet reporta{" "}
      <strong>{walletChain}</strong>. Las direcciones mostradas pueden no existir en esta cadena.
    </div>
  );
}
