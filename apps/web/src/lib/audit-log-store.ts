export type AuditLogEntry = {
  id: string;
  action: string;
  detail: string;
  at: string;
};

const logs: AuditLogEntry[] = [];
let seq = 0;

const MAX = 500;

export function appendAuditLog(entry: Omit<AuditLogEntry, "id">) {
  seq += 1;
  logs.unshift({ id: `a-${seq}`, ...entry });
  if (logs.length > MAX) logs.length = MAX;
}

export function readAuditLogs(limit = 100): AuditLogEntry[] {
  return logs.slice(0, limit);
}
