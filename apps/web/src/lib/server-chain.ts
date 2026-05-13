import { createPublicClient, defineChain, http, type Address, type Chain } from "viem";

const BASE_MAINNET_ID = 8453;
const HARDHAT_LOCAL_ID = 31337;

export function getServerRpcUrl(): string | undefined {
  return (
    process.env.RESERVEX_RPC_URL?.trim() ||
    process.env.RESERVEX_CDK_L2_RPC_URL?.trim() ||
    process.env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL?.trim() ||
    process.env.INDEXER_RPC_URL?.trim()
  );
}

/**
 * ChainId para APIs server-side.
 * - Producción sin env explícito: Base mainnet (8453).
 * - Desarrollo sin env: Hardhat local (31337) — definí RESERVEX_CHAIN_ID / RESERVEX_CDK_CHAIN_ID para CDK.
 */
export function getServerChainId(): number {
  const c =
    process.env.RESERVEX_CHAIN_ID?.trim() ??
    process.env.RESERVEX_CDK_CHAIN_ID?.trim() ??
    process.env.NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID?.trim() ??
    process.env.NEXT_PUBLIC_CHAIN_ID?.trim();
  if (c) return Number(c);
  if (process.env.NODE_ENV === "production") {
    return BASE_MAINNET_ID;
  }
  return HARDHAT_LOCAL_ID;
}

export function getServerChain(): Chain {
  const id = getServerChainId();
  const rpc = getServerRpcUrl() ?? (id === BASE_MAINNET_ID ? "https://mainnet.base.org" : "");
  return defineChain({
    id,
    name: id === BASE_MAINNET_ID ? "Base" : "ReserveX Chain",
    nativeCurrency: { name: "ReserveX Gas", symbol: id === BASE_MAINNET_ID ? "ETH" : "RXG", decimals: 18 },
    rpcUrls: { default: { http: rpc ? [rpc] : [] } },
  });
}

export function getServerPublicClient() {
  const rpc = getServerRpcUrl();
  if (!rpc) return null;
  return createPublicClient({ chain: getServerChain(), transport: http(rpc) });
}

export function cleanAddr(v: string | undefined): Address | undefined {
  if (!v || v === "0x0000000000000000000000000000000000000000") return undefined;
  return v as Address;
}

export function serverContractAddresses() {
  return {
    router: cleanAddr(process.env.NEXT_PUBLIC_RESERVEX_ROUTER),
    factory: cleanAddr(process.env.NEXT_PUBLIC_RESERVEX_FACTORY),
    riskManager: cleanAddr(process.env.NEXT_PUBLIC_RESERVEX_RISK_MANAGER),
    feeManager: cleanAddr(process.env.NEXT_PUBLIC_RESERVEX_FEE_MANAGER),
    arbitrageExecutor: cleanAddr(process.env.NEXT_PUBLIC_RESERVEX_ARB_EXECUTOR),
  };
}
