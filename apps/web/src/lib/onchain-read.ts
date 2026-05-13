import { encodeFunctionData, parseAbi, type Address, type PublicClient } from "viem";
import type { RouteQuote } from "@/lib/routing-from-indexed";

const routerReadAbi = parseAbi([
  "function getAmountsOut(uint256 amountIn, address[] path) view returns (uint256[] amounts)",
]);

const routerWriteAbi = parseAbi([
  "function swapExactTokensForTokens(uint256 amountIn, uint256 amountOutMin, address[] path, address to, uint256 deadline) nonpayable",
]);

const arbAbi = parseAbi([
  "function executeTwoPoolArbitrage(address poolBuy, address poolSell, address tokenStart, uint256 amountIn, uint256 minProfit, uint16 maxSlippageBps, uint256 deadline) nonpayable",
]);

const riskAbi = parseAbi([
  "function poolPaused(address pool) view returns (bool)",
  "function maxSwapAmount(address pool) view returns (uint256)",
  "function poolRiskCategory(address pool) view returns (uint8)",
  "function tokenAllowed(address token) view returns (bool)",
]);

export async function readRouterAmountsOut(
  client: PublicClient,
  router: Address,
  amountIn: bigint,
  path: Address[],
): Promise<bigint[] | null> {
  if (path.length < 2) return null;
  try {
    const amounts = await client.readContract({
      address: router,
      abi: routerReadAbi,
      functionName: "getAmountsOut",
      args: [amountIn, path],
    });
    return [...amounts];
  } catch {
    return null;
  }
}

export function encodeSwapCalldata(
  amountIn: bigint,
  amountOutMin: bigint,
  path: Address[],
  to: Address,
  deadline: bigint,
): `0x${string}` {
  return encodeFunctionData({
    abi: routerWriteAbi,
    functionName: "swapExactTokensForTokens",
    args: [amountIn, amountOutMin, path, to, deadline],
  });
}

export function encodeArbCalldata(
  poolBuy: Address,
  poolSell: Address,
  tokenStart: Address,
  amountIn: bigint,
  minProfit: bigint,
  maxSlippageBps: number,
  deadline: bigint,
): `0x${string}` {
  return encodeFunctionData({
    abi: arbAbi,
    functionName: "executeTwoPoolArbitrage",
    args: [poolBuy, poolSell, tokenStart, amountIn, minProfit, maxSlippageBps, deadline],
  });
}

export async function quoteWithRouterWhenPossible(
  client: PublicClient,
  router: Address,
  pathAddresses: Address[],
  amountIn: bigint,
  indexedQuote: RouteQuote,
  slippageBps: number,
): Promise<RouteQuote> {
  const onChain = await readRouterAmountsOut(client, router, amountIn, pathAddresses);
  if (!onChain || onChain.length === 0) return indexedQuote;
  const out = onChain[onChain.length - 1]!;
  const min = (out * BigInt(10_000 - slippageBps)) / 10_000n;
  return {
    ...indexedQuote,
    expectedOut: out.toString(),
    minimumReceived: min.toString(),
    priceImpactBps: indexedQuote.priceImpactBps,
  };
}

export type PoolRiskRow = {
  pool: string;
  paused: boolean;
  maxSwapAmount: string;
  riskCategory: number;
};

export async function readPoolRiskRows(client: PublicClient, riskManager: Address, poolAddresses: Address[]): Promise<PoolRiskRow[]> {
  const out: PoolRiskRow[] = [];
  for (const pool of poolAddresses) {
    const [paused, maxAmt, cat] = await Promise.all([
      client.readContract({ address: riskManager, abi: riskAbi, functionName: "poolPaused", args: [pool] }),
      client.readContract({ address: riskManager, abi: riskAbi, functionName: "maxSwapAmount", args: [pool] }),
      client.readContract({ address: riskManager, abi: riskAbi, functionName: "poolRiskCategory", args: [pool] }),
    ]);
    out.push({ pool, paused, maxSwapAmount: maxAmt.toString(), riskCategory: Number(cat) });
  }
  return out;
}

export async function readTokenAllowed(client: PublicClient, riskManager: Address, token: Address): Promise<boolean> {
  return client.readContract({
    address: riskManager,
    abi: riskAbi,
    functionName: "tokenAllowed",
    args: [token],
  });
}
