/**
 * Config pública de ReserveX Chain (CDK) desde NEXT_PUBLIC_*.
 * Sin secretos; seguro para cliente y servidor.
 */
export function getReservexCdkPublicConfig(): {
  chainId: number;
  rpcUrl: string;
  configured: boolean;
} | null {
  const rpc = process.env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL?.trim() ?? "";
  const idRaw = process.env.NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID?.trim() ?? "";
  if (!rpc || !idRaw) return null;
  const chainId = Number(idRaw);
  if (!Number.isFinite(chainId) || chainId <= 0) return null;
  return { chainId, rpcUrl: rpc, configured: true };
}

export function walletConnectProjectIdConfigured(): boolean {
  const id = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim() ?? "";
  if (!id) return false;
  const hex = id.replace(/[^a-fA-F0-9]/g, "");
  if (/^0+$/.test(hex)) return false;
  return true;
}
