/**
 * Fixtures de pools/tokens para desarrollo. Solo deben usarse cuando `allowMockData()` es true
 * (entorno `local` y políticas de datos compatibles).
 */

export type TokenCategory = "stablecoin" | "bluechip" | "fiat_token" | "ecosystem" | "experimental";

export type MockToken = {
  symbol: string;
  name: string;
  decimals: number;
  address: `0x${string}`;
  category: TokenCategory;
};

export type MockPool = {
  id: string;
  token0: MockToken;
  token1: MockToken;
  reserve0: string;
  reserve1: string;
  tvlUsd: string;
  volume24hUsd: string;
  feeBps: number;
  aprEst: string;
  risk: "A" | "B" | "C" | "D" | "X";
};

const addr = (n: number) => `0x${n.toString(16).padStart(40, "0")}` as `0x${string}`;

export const MOCK_TOKENS: MockToken[] = [
  { symbol: "mUSDC", name: "Mock USDC", decimals: 6, address: addr(0x1001), category: "stablecoin" },
  { symbol: "mUSDT", name: "Mock USDT", decimals: 6, address: addr(0x1002), category: "stablecoin" },
  { symbol: "mDAI", name: "Mock DAI", decimals: 18, address: addr(0x1003), category: "stablecoin" },
  { symbol: "mWETH", name: "Mock WETH", decimals: 18, address: addr(0x1004), category: "bluechip" },
  { symbol: "tARS", name: "Tokenized ARS (futuro)", decimals: 18, address: addr(0x2001), category: "fiat_token" },
  { symbol: "tBRL", name: "Tokenized BRL (futuro)", decimals: 18, address: addr(0x2002), category: "fiat_token" },
  { symbol: "tMXN", name: "Tokenized MXN (futuro)", decimals: 18, address: addr(0x2003), category: "fiat_token" },
  { symbol: "tCOP", name: "Tokenized COP (futuro)", decimals: 18, address: addr(0x2004), category: "fiat_token" },
  { symbol: "tEUR", name: "Tokenized EUR (futuro)", decimals: 18, address: addr(0x2005), category: "fiat_token" },
];

export const MOCK_POOLS: MockPool[] = [
  {
    id: "mUSDC-mUSDT",
    token0: MOCK_TOKENS[0],
    token1: MOCK_TOKENS[1],
    reserve0: "4800000000000",
    reserve1: "4795000000000",
    tvlUsd: "9.6M",
    volume24hUsd: "420k",
    feeBps: 10,
    aprEst: "3.2%",
    risk: "A",
  },
  {
    id: "mUSDC-mDAI",
    token0: MOCK_TOKENS[0],
    token1: MOCK_TOKENS[2],
    reserve0: "3100000000000",
    reserve1: "3080000000000",
    tvlUsd: "6.1M",
    volume24hUsd: "210k",
    feeBps: 10,
    aprEst: "2.7%",
    risk: "A",
  },
  {
    id: "mUSDT-mDAI",
    token0: MOCK_TOKENS[1],
    token1: MOCK_TOKENS[2],
    reserve0: "1210000000000",
    reserve1: "1185000000000",
    tvlUsd: "2.4M",
    volume24hUsd: "95k",
    feeBps: 10,
    aprEst: "2.1%",
    risk: "B",
  },
  {
    id: "mWETH-mUSDC",
    token0: MOCK_TOKENS[3],
    token1: MOCK_TOKENS[0],
    reserve0: "920000000000000000000",
    reserve1: "2850000000000",
    tvlUsd: "4.8M",
    volume24hUsd: "640k",
    feeBps: 10,
    aprEst: "4.8%",
    risk: "B",
  },
  {
    id: "mUSDC-mUSDT-B",
    token0: MOCK_TOKENS[0],
    token1: MOCK_TOKENS[1],
    reserve0: "4500000000000",
    reserve1: "5100000000000",
    tvlUsd: "9.6M",
    volume24hUsd: "80k",
    feeBps: 10,
    aprEst: "2.9%",
    risk: "A",
  },
];

export function getTokenBySymbol(symbol: string) {
  return MOCK_TOKENS.find((t) => t.symbol === symbol);
}

export function getPoolById(id: string) {
  return MOCK_POOLS.find((p) => p.id === id);
}
