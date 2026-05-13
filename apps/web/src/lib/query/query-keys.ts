/**
 * Claves TanStack Query centralizadas para deduplicación e invalidación quirúrgica.
 */

export const chainKeys = {
  all: ["chain"] as const,
  status: () => [...chainKeys.all, "status"] as const,
};

export const deploymentKeys = {
  all: ["deployment"] as const,
  snapshot: () => [...deploymentKeys.all, "snapshot"] as const,
};

export const poolKeys = {
  all: ["pools"] as const,
  health: () => [...poolKeys.all, "health"] as const,
  /** Solo conteo de filas (misma API, distinta forma → clave distinta para no contaminar `health`). */
  healthSummary: () => [...poolKeys.all, "health", "summary"] as const,
};

export const analyticsKeys = {
  all: ["analytics"] as const,
  snapshot: () => [...analyticsKeys.all, "snapshot"] as const,
};

export const riskKeys = {
  all: ["risk"] as const,
  snapshot: () => [...riskKeys.all, "snapshot"] as const,
  snapshotAdmin: () => [...riskKeys.all, "snapshot", "admin"] as const,
};

export const arbitrageKeys = {
  all: ["arbitrage"] as const,
  opportunities: () => [...arbitrageKeys.all, "opportunities"] as const,
  opportunitiesAdmin: () => [...arbitrageKeys.all, "opportunities", "admin"] as const,
};

export const treasuryKeys = {
  all: ["treasury"] as const,
  panel: () => [...treasuryKeys.all, "panel"] as const,
};

export const poolsApiKeys = {
  all: ["poolsApi"] as const,
  /** Lista /api/pools + tokens desde /api/deployment (bootstrap para hooks on-chain). */
  bootstrap: () => [...poolsApiKeys.all, "bootstrap"] as const,
};
