const ZERO = "0x0000000000000000000000000000000000000000".toLowerCase();

const CRITICAL_CONTRACT_KEYS = [
  "factory",
  "router",
  "feeManager",
  "riskManager",
  "treasury",
  "arbitrageExecutor",
] as const;

/** Devuelve mensaje de error o null si el JSON de deployment es usable. */
export function validateDeploymentSnapshotFromJson(data: unknown, context: string): string | null {
  if (!data || typeof data !== "object") {
    return `${context}: deployment vacío o inválido`;
  }
  const o = data as Record<string, unknown>;
  const contracts = o.contracts as Record<string, string> | undefined;
  if (!contracts || typeof contracts !== "object") {
    return `${context}: falta "contracts"`;
  }
  for (const k of CRITICAL_CONTRACT_KEYS) {
    const v = contracts[k];
    if (typeof v !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(v) || v.toLowerCase() === ZERO) {
      return `${context}: contracts.${k} ausente o dirección cero`;
    }
  }
  const tokens = o.tokens as Record<string, unknown> | undefined;
  if (!tokens || typeof tokens !== "object" || Object.keys(tokens).length === 0) {
    return `${context}: falta "tokens" o está vacío`;
  }
  const pools = o.pools as Record<string, unknown> | undefined;
  if (!pools || typeof pools !== "object" || Object.keys(pools).length === 0) {
    return `${context}: falta "pools" o está vacío`;
  }
  return null;
}

export function assertDeploymentSnapshotFromJson(data: unknown, context: string): void {
  const err = validateDeploymentSnapshotFromJson(data, context);
  if (err) throw new Error(err);
}
