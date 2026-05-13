import { RESERVEX_DEPLOYMENT_LOCALHOST } from "@/generated/reservex-deployment-localhost";
import { RESERVEX_DEPLOYMENT_CDK } from "@/generated/reservex-deployment-cdk";

export type ReserveXDeploymentSnapshot =
  | typeof RESERVEX_DEPLOYMENT_LOCALHOST
  | typeof RESERVEX_DEPLOYMENT_CDK;

const HARDHAT_LIKE_IDS = new Set([31337, 1337]);

/** chainId público de ReserveX CDK desde env (debe coincidir con `cast chain-id`). */
export function cdkChainIdFromEnv(): number {
  return Number(
    process.env.NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID ||
      process.env.RESERVEX_CDK_CHAIN_ID ||
      process.env.RESERVEX_CHAIN_ID ||
      "2151908",
  );
}

/**
 * Snapshot de deployment para la cadena indicada (wallet en cliente, o env en servidor).
 * Usá `NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK=localhost|cdk` para forzar sin wallet.
 */
export function deploymentForChainId(chainId: number | undefined): ReserveXDeploymentSnapshot {
  const override = process.env.NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK?.trim();
  if (override === "localhost") return RESERVEX_DEPLOYMENT_LOCALHOST;
  if (override === "cdk") return RESERVEX_DEPLOYMENT_CDK;

  if (chainId !== undefined && HARDHAT_LIKE_IDS.has(chainId)) {
    return RESERVEX_DEPLOYMENT_LOCALHOST;
  }
  const cdkId = cdkChainIdFromEnv();
  if (chainId !== undefined && chainId === cdkId) {
    return RESERVEX_DEPLOYMENT_CDK;
  }
  if (chainId === undefined) {
    return serverSideDefaultDeployment();
  }
  if (process.env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL?.trim()) {
    return RESERVEX_DEPLOYMENT_CDK;
  }
  return RESERVEX_DEPLOYMENT_LOCALHOST;
}

function serverSideDefaultDeployment(): ReserveXDeploymentSnapshot {
  const profile = process.env.RESERVEX_DEPLOYMENT_PROFILE?.trim().toLowerCase();
  if (profile === "cdk" || profile === "reservexcdk" || profile === "reservex-cdk") {
    return RESERVEX_DEPLOYMENT_CDK;
  }
  if (profile === "localhost") {
    return RESERVEX_DEPLOYMENT_LOCALHOST;
  }

  const c =
    process.env.RESERVEX_CHAIN_ID?.trim() ||
    process.env.RESERVEX_CDK_CHAIN_ID?.trim() ||
    process.env.NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID?.trim() ||
    process.env.NEXT_PUBLIC_CHAIN_ID?.trim();
  if (c) {
    const n = Number(c);
    if (HARDHAT_LIKE_IDS.has(n)) return RESERVEX_DEPLOYMENT_LOCALHOST;
    if (n === cdkChainIdFromEnv()) return RESERVEX_DEPLOYMENT_CDK;
  }
  const rpc =
    process.env.RESERVEX_RPC_URL?.trim() ||
    process.env.RESERVEX_CDK_L2_RPC_URL?.trim() ||
    process.env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL?.trim() ||
    "";
  if (rpc.includes(":8545") && !process.env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL?.trim()) {
    return RESERVEX_DEPLOYMENT_LOCALHOST;
  }
  if (process.env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL?.trim()) {
    return RESERVEX_DEPLOYMENT_CDK;
  }
  return RESERVEX_DEPLOYMENT_LOCALHOST;
}

export function getServerDeployment(): ReserveXDeploymentSnapshot {
  return serverSideDefaultDeployment();
}

/**
 * En cliente: si la wallet está en una red desconocida respecto a deployments ReserveX.
 * Sin efecto cuando `NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK` fuerza localhost|cdk.
 */
export function deploymentResolutionWarning(chainId: number | undefined): string | null {
  if (chainId === undefined) return null;
  if (process.env.NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK?.trim()) return null;
  if (HARDHAT_LIKE_IDS.has(chainId)) return null;
  const cdkId = cdkChainIdFromEnv();
  if (!Number.isFinite(cdkId) || cdkId <= 0) return null;
  if (chainId === cdkId) return null;
  return `Red conectada (chainId ${chainId}) no es Hardhat local (31337) ni ReserveX CDK (${cdkId}). Los contratos pueden no existir en esta red. Cambiá la red en la wallet o definí NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK=localhost|cdk.`;
}
