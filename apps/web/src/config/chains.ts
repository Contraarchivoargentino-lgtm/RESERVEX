import { getServerChainId, getServerRpcUrl } from "@/lib/server-chain";

/** ChainId esperado por la capa servidor (env / fallback). */
export function getExpectedServerChainId(): number {
  return getServerChainId();
}

export function getExpectedServerRpcUrl(): string | undefined {
  return getServerRpcUrl();
}

/** RPC para mostrar en UI/API sin exponer path con secretos (p.ej. algunos proveedores). */
export function sanitizeRpcUrlForDisplay(url: string | undefined): string | null {
  if (!url?.trim()) return null;
  try {
    const u = new URL(url);
    const path = u.pathname && u.pathname !== "/" ? "/***" : "";
    return `${u.protocol}//${u.hostname}${u.port ? `:${u.port}` : ""}${path}`;
  } catch {
    return "(url inválida)";
  }
}
