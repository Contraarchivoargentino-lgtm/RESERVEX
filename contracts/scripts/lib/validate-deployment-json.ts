const ZERO = "0x0000000000000000000000000000000000000000".toLowerCase();

const CRITICAL_CONTRACT_KEYS = [
  "factory",
  "router",
  "feeManager",
  "riskManager",
  "treasury",
  "arbitrageExecutor",
] as const;

export type DeploymentValidationResult = { ok: true } | { ok: false; message: string };

/**
 * Valida un deployment JSON antes de generar TS en apps/web.
 */
export function validateDeploymentJsonForSync(jsonPath: string, data: unknown): DeploymentValidationResult {
  if (!data || typeof data !== "object") {
    return { ok: false, message: `${jsonPath}: deployment vacío o inválido` };
  }
  const o = data as Record<string, unknown>;
  if (o.flavor === "production-core-only") {
    return validateProductionCoreContracts(jsonPath, o);
  }
  const contracts = o.contracts as Record<string, string> | undefined;
  if (!contracts || typeof contracts !== "object") {
    return { ok: false, message: `${jsonPath}: falta "contracts"` };
  }
  for (const k of CRITICAL_CONTRACT_KEYS) {
    const v = contracts[k];
    if (typeof v !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(v) || v.toLowerCase() === ZERO) {
      return { ok: false, message: `${jsonPath}: contracts.${k} ausente o dirección cero` };
    }
  }
  const tokens = o.tokens as Record<string, unknown> | undefined;
  if (!tokens || typeof tokens !== "object" || Object.keys(tokens).length === 0) {
    return { ok: false, message: `${jsonPath}: falta "tokens" o está vacío` };
  }
  const pools = o.pools as Record<string, unknown> | undefined;
  if (!pools || typeof pools !== "object" || Object.keys(pools).length === 0) {
    return { ok: false, message: `${jsonPath}: falta "pools" o está vacío (se esperan pools para MVP)` };
  }
  return { ok: true };
}

function validateProductionCoreContracts(jsonPath: string, o: Record<string, unknown>): DeploymentValidationResult {
  const contracts = o.contracts as Record<string, string> | undefined;
  if (!contracts || typeof contracts !== "object") {
    return { ok: false, message: `${jsonPath}: falta "contracts"` };
  }
  for (const k of CRITICAL_CONTRACT_KEYS) {
    const v = contracts[k];
    if (typeof v !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(v) || v.toLowerCase() === ZERO) {
      return { ok: false, message: `${jsonPath}: contracts.${k} ausente o dirección cero` };
    }
  }
  return { ok: true };
}

export function assertDeploymentJsonForSync(jsonPath: string, data: unknown): void {
  const r = validateDeploymentJsonForSync(jsonPath, data);
  if (!r.ok) throw new Error(r.message);
}
