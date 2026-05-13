import { type Address, isAddress } from "viem";

export type { Address } from "viem";

/** Valida formato de dirección EVM; no comprueba que sea un contrato desplegado. */
export function assertValidAddress(addr: string, label = "address"): asserts addr is Address {
  if (!isAddress(addr)) {
    throw new Error(`${label}: dirección inválida`);
  }
}

/** Alineá wallet/RPC con el `chainId` declarado en `deployments/*.json` antes de construir calldata. */
export function assertDeploymentChainMatches(walletOrRpcChainId: number, deploymentChainId: number): void {
  if (!Number.isFinite(walletOrRpcChainId) || walletOrRpcChainId <= 0) {
    throw new Error("chainId de wallet/RPC inválido");
  }
  if (!Number.isFinite(deploymentChainId) || deploymentChainId <= 0) {
    throw new Error("deployment.chainId inválido");
  }
  if (walletOrRpcChainId !== deploymentChainId) {
    throw new Error(
      `chainId conectado (${walletOrRpcChainId}) ≠ deployment (${deploymentChainId}). Cambiá de red o el perfil RESERVEX_DEPLOYMENT_PROFILE.`,
    );
  }
}

/**
 * Obtiene chainId CDK desde env sin asumir mainnet.
 * @returns `null` si no hay variable definida (forzá configuración explícita en integraciones serias).
 */
export function readExplicitChainIdFromEnv(): number | null {
  const raw =
    process.env.NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID?.trim() ||
    process.env.RESERVEX_CDK_CHAIN_ID?.trim() ||
    process.env.RESERVEX_CHAIN_ID?.trim() ||
    "";
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * El SDK **no** lee ni genera claves privadas. Las firmas deben ocurrir en wallet local,
 * HSM o servicio de custodia fuera del paquete.
 */
export function assertNoPrivateKeyInObject(envSnapshot: Record<string, string | undefined>): void {
  for (const [k, v] of Object.entries(envSnapshot)) {
    if (!v) continue;
    const kl = k.toUpperCase();
    if ((kl.includes("PRIVATE_KEY") || kl.includes("SECRET")) && !kl.includes("PUBLIC")) {
      throw new Error("Refuerzo SDK: no pasar secretos/calves privadas al cliente SDK.");
    }
  }
}
