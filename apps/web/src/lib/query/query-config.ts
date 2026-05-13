/**
 * Tiempos de cache alineados a docs/WEB_PERFORMANCE_GUIDE.md
 */

export const STALE = {
  chainStatus: 15_000,
  poolHealth: 45_000,
  deployment: 60_000,
  poolsApi: 60_000,
  analytics: 45_000,
  risk: 30_000,
  riskAdmin: 20_000,
  arbitrage: 30_000,
  arbitrageAdmin: 20_000,
  treasury: 45_000,
  default: 30_000,
} as const;

export const GC_TIME = {
  default: 5 * 60_000,
} as const;
