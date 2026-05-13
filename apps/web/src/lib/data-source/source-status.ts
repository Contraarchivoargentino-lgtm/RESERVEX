import type { SourceHealth } from "./data-source-types";

export function rpcHealthFromChainStatusPayload(payload: {
  blockNumber?: string;
  error?: string;
  message?: string;
}): SourceHealth {
  if (payload.error || payload.message) return "fail";
  if (payload.blockNumber && payload.blockNumber !== "0") return "ok";
  return "warn";
}

export function deploymentHealth(hasDeployment: boolean, valid: boolean): SourceHealth {
  if (!hasDeployment) return "fail";
  if (!valid) return "warn";
  return "ok";
}
