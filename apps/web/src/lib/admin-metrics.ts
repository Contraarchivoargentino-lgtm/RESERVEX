import { appendAuditLog } from "@/lib/audit-log-store";

export type AdminMetrics = {
  tvl: string;
  vol24h: string;
  protocolFees: string;
  treasury: string;
  riskFund: string;
  poolsActive: number;
  poolsPaused: number;
  arbExecuted: number;
  apiRequests24h: number;
  alerts: { level: string; message: string }[];
};

/** Snapshot MVP: mezcla mock; enlazar indexer en fases posteriores. */
export function getAdminMetricsSnapshot(): AdminMetrics {
  return {
    tvl: "$23.1M (mock)",
    vol24h: "$1.36M (mock)",
    protocolFees: "$4.2k (mock)",
    treasury: "$890k (mock)",
    riskFund: "$120k (mock)",
    poolsActive: 4,
    poolsPaused: 0,
    arbExecuted: 12,
    apiRequests24h: 12840,
    alerts: [{ level: "info", message: "Ningún circuit breaker activo (simulado)." }],
  };
}

export function recordAdminAction(action: string, detail?: string) {
  appendAuditLog({ action, detail: detail ?? "", at: new Date().toISOString() });
}
