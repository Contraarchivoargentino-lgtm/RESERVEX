/**
 * Origen de datos para API y flags de entorno.
 */

import { getRuntimeEnvironment } from "@/config/app-environment";

export function isOnchainDataMode(): boolean {
  return process.env.NEXT_PUBLIC_RESERVEX_DATA_SOURCE === "onchain";
}

/** Datos mock en API/hooks: solo LOCAL DEV salvo flags explícitos. */
export function allowMockData(): boolean {
  const env = getRuntimeEnvironment();
  if (env === "testnet" || env === "production") return false;
  if (isOnchainDataMode()) return false;
  if (process.env.NODE_ENV === "production") return false;
  if (process.env.NEXT_PUBLIC_RESERVEX_ALLOW_MOCK === "0") return false;
  return true;
}

export function isProductionBuild(): boolean {
  return process.env.NODE_ENV === "production";
}
