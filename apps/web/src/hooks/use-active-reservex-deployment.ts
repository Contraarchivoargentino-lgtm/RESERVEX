"use client";

import { useMemo } from "react";
import { useChainId } from "wagmi";
import { deploymentForChainId, deploymentResolutionWarning, type ReserveXDeploymentSnapshot } from "@/lib/active-deployment";

export function useActiveReserveXDeployment(): ReserveXDeploymentSnapshot {
  const chainId = useChainId();
  return useMemo(() => deploymentForChainId(chainId), [chainId]);
}

/** Advertencia si chainId de la wallet no coincide con localhost/CDK conocidos (ver `deploymentResolutionWarning`). */
export function useDeploymentResolutionWarning(): string | null {
  const chainId = useChainId();
  return useMemo(() => deploymentResolutionWarning(chainId), [chainId]);
}
