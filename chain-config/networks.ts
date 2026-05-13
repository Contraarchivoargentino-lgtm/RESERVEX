import type { ChainConfig } from "./chain.config";
import { DEFAULT_NETWORK, getChainConfig, type ReserveXNetwork } from "./chain.config";

export type { ReserveXNetwork };

export type NetworkDescriptor = {
  id: ReserveXNetwork;
  label: string;
  viemChainId: bigint;
  rpcUrlEnv: string;
  status: "active_mvp" | "future_mock";
};

export const NETWORKS: NetworkDescriptor[] = [
  {
    id: "local",
    label: "Local / Hardhat",
    viemChainId: 31337n,
    rpcUrlEnv: "LOCAL_RPC_URL",
    status: "active_mvp",
  },
  {
    id: "reservex_devnet",
    label: "ReserveX Devnet (mock)",
    viemChainId: getChainConfig("reservex_devnet").chainId,
    rpcUrlEnv: "RESERVEX_DEVNET_RPC_URL",
    status: "future_mock",
  },
  {
    id: "reservex_testnet",
    label: "ReserveX Testnet (mock)",
    viemChainId: getChainConfig("reservex_testnet").chainId,
    rpcUrlEnv: "RESERVEX_TESTNET_RPC_URL",
    status: "future_mock",
  },
];

export function getDefaultNetwork(): ReserveXNetwork {
  return DEFAULT_NETWORK;
}

export function getNetworkConfig(network: ReserveXNetwork): ChainConfig {
  return getChainConfig(network);
}

/** Mapa rápido chainId -> red mock (para futuro wagmi custom chain). */
export function resolveNetworkByChainId(chainId: bigint): ReserveXNetwork | null {
  for (const n of NETWORKS) {
    if (n.viemChainId === chainId) return n.id;
  }
  return null;
}

export { CHAIN_CONFIG_BY_NETWORK, getChainConfig } from "./chain.config";
