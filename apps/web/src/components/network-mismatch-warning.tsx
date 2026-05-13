"use client";

import { useDeploymentResolutionWarning } from "@/hooks/use-active-reservex-deployment";

/** Advertencia cuando la red de la wallet no es Hardhat/CDK esperados (ver `deploymentResolutionWarning`). */
export function NetworkMismatchWarning() {
  const warn = useDeploymentResolutionWarning();
  if (!warn) return null;
  return (
    <div className="rounded-md border border-amber-600/45 bg-amber-950/35 px-3 py-2 text-sm text-amber-50" role="alert">
      {warn}
    </div>
  );
}
