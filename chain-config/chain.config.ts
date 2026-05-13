/**
 * Configuración conceptual de ReserveX Chain (mock).
 * No activa rollup ni nodos reales.
 */

export type ReserveXNetwork = "local" | "reservex_devnet" | "reservex_testnet";

export type RollupFlavor = "op_stack" | "polygon_cdk" | "avalanche_subnet" | "undecided";

export type ChainConfig = {
  chainId: bigint;
  name: string;
  shortName: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  /** Flujo de ejecución objetivo (documental). */
  rollupFlavor: RollupFlavor;
  /** Host L1/L2 cuando aplique (placeholder). */
  settlementLayer: "ethereum" | "polygon_pos" | "avalanche_c" | "mock";
  /** Prefijo para futuros explorers. */
  explorerBaseUrlMock: string;
};

const LOCAL_EVM: ChainConfig = {
  chainId: 31337n,
  name: "ReserveX Local EVM (Hardhat)",
  shortName: "rx-local",
  nativeCurrency: { name: "Ether (local)", symbol: "ETH", decimals: 18 },
  rollupFlavor: "undecided",
  settlementLayer: "mock",
  explorerBaseUrlMock: "https://explorer-mock.local",
};

const RESERVEX_DEVNET_MOCK: ChainConfig = {
  chainId: 710071n,
  name: "ReserveX Devnet (mock)",
  shortName: "rx-devnet",
  nativeCurrency: { name: "ReserveX Gas", symbol: "RXG", decimals: 18 },
  rollupFlavor: "op_stack",
  settlementLayer: "mock",
  explorerBaseUrlMock: "https://devnet-explorer.reservex.local",
};

const RESERVEX_TESTNET_MOCK: ChainConfig = {
  chainId: 710072n,
  name: "ReserveX Testnet (mock)",
  shortName: "rx-testnet",
  nativeCurrency: { name: "ReserveX Gas", symbol: "RXG", decimals: 18 },
  rollupFlavor: "polygon_cdk",
  settlementLayer: "ethereum",
  explorerBaseUrlMock: "https://testnet-explorer.reservex.local",
};

export const CHAIN_CONFIG_BY_NETWORK: Record<ReserveXNetwork, ChainConfig> = {
  local: LOCAL_EVM,
  reservex_devnet: RESERVEX_DEVNET_MOCK,
  reservex_testnet: RESERVEX_TESTNET_MOCK,
};

export function getChainConfig(network: ReserveXNetwork): ChainConfig {
  return CHAIN_CONFIG_BY_NETWORK[network];
}

/** Chain activa por defecto en UI futura: local hasta migración. */
export const DEFAULT_NETWORK: ReserveXNetwork = "local";
