import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createPublicClient, defineChain, http, parseAbi, parseAbiItem, type Address } from "viem";
import { getIndexerDeploymentJsonPath } from "./deployment-path.js";
import { loadPreviousSnapshot, persistSnapshot, saveCursor } from "./persist.js";
import { withRetries } from "./atomic-json.js";

type Deployment = {
  chainId: number;
  contracts: { factory: string; treasury: string; feeManager: string };
  tokens: Record<string, { address: string; decimals: number; symbol: string }>;
  pools: Record<string, { address: string; token0: string; token1: string; riskCategory: number }>;
};

type PoolRegistryEntry = {
  id: string;
  address: string;
  token0Address: string;
  token1Address: string;
  token0: string;
  token1: string;
  riskCategory: number;
};

const root = path.resolve(process.cwd(), "..", "..");
const deploymentPath = getIndexerDeploymentJsonPath();
const rpcUrl =
  process.env.INDEXER_RPC_URL ??
  process.env.RESERVEX_RPC_URL ??
  process.env.RESERVEX_CDK_L2_RPC_URL ??
  process.env.LOCAL_RPC_URL ??
  "http://127.0.0.1:8545";

const poolReadAbi = parseAbi(["function getReserves() view returns (uint256, uint256)"]);
const feeReadAbi = parseAbi([
  "function getEffectivePoolFees(address pool) view returns (uint16 totalBps, uint16 lpBps, uint16 treasuryBps, uint16 riskBps, uint16 growthBps)",
]);

function readDeployment(): Deployment {
  if (!fs.existsSync(deploymentPath)) {
    throw new Error(`No existe deployment: ${deploymentPath}.`);
  }
  const raw = JSON.parse(fs.readFileSync(deploymentPath, "utf8")) as Deployment & { contracts: { feeManager?: string } };
  if (!raw.contracts?.feeManager) {
    throw new Error("deployment.contracts.feeManager es obligatorio para reservas/fees on-chain.");
  }
  return raw as Deployment;
}

function tokenMetaByAddress(deployment: Deployment, address: string) {
  const found = Object.values(deployment.tokens).find((t) => t.address.toLowerCase() === address.toLowerCase());
  return found ?? { address, decimals: 18, symbol: `${address.slice(0, 6)}…${address.slice(-4)}` };
}

function tokenSymbolByAddress(deployment: Deployment, address: string) {
  return tokenMetaByAddress(deployment, address).symbol;
}

function poolIdFromTokens(sym0: string, sym1: string) {
  return `${sym0}-${sym1}`;
}

function buildRegistryFromDeployment(deployment: Deployment): Record<string, PoolRegistryEntry> {
  const reg: Record<string, PoolRegistryEntry> = {};
  for (const [id, p] of Object.entries(deployment.pools ?? {})) {
    const t0 = tokenMetaByAddress(deployment, p.token0);
    const t1 = tokenMetaByAddress(deployment, p.token1);
    reg[p.address.toLowerCase()] = {
      id,
      address: p.address,
      token0Address: p.token0,
      token1Address: p.token1,
      token0: t0.symbol,
      token1: t1.symbol,
      riskCategory: p.riskCategory,
    };
  }
  return reg;
}

function mergePoolRegistry(prev: Record<string, PoolRegistryEntry> | undefined, deployment: Deployment, created: PoolRegistryEntry[]) {
  const next = { ...(prev ?? {}), ...buildRegistryFromDeployment(deployment) };
  for (const c of created) {
    next[c.address.toLowerCase()] = c;
  }
  return next;
}

function mergeEvents<T extends { blockNumber: string; dedupeKey: string }>(
  prev: T[] | undefined,
  startMerge: bigint,
  safe: bigint,
  incoming: T[],
): T[] {
  const kept = (prev ?? []).filter((x) => BigInt(x.blockNumber) < startMerge);
  const inWin = incoming.filter((x) => {
    const b = BigInt(x.blockNumber);
    return b >= startMerge && b <= safe;
  });
  const map = new Map<string, T>();
  for (const x of kept) map.set(x.dedupeKey, x);
  for (const x of inWin) map.set(x.dedupeKey, x);
  return [...map.values()].sort((a, b) => {
    const d = BigInt(a.blockNumber) - BigInt(b.blockNumber);
    if (d !== 0n) return Number(d);
    return a.dedupeKey.localeCompare(b.dedupeKey);
  });
}

function normalizeForMerge<T extends { blockNumber?: string; dedupeKey?: string; txHash?: string }>(
  arr: T[] | undefined,
): Array<T & { blockNumber: string; dedupeKey: string }> {
  return (arr ?? []).map((x, i) => ({
    ...x,
    blockNumber: x.blockNumber ?? "0",
    dedupeKey: x.dedupeKey ?? `${String(x.txHash ?? "unknown")}:${i}`,
  })) as Array<T & { blockNumber: string; dedupeKey: string }>;
}

async function enrichPoolsWithReserves(
  client: ReturnType<typeof createPublicClient>,
  feeManager: Address,
  pools: PoolRegistryEntry[],
): Promise<Array<PoolRegistryEntry & { reserve0: string; reserve1: string; feeTotalBps: number }>> {
  if (pools.length === 0) return [];

  const out: Array<PoolRegistryEntry & { reserve0: string; reserve1: string; feeTotalBps: number }> = [];
  for (const pool of pools) {
    let r0 = 0n;
    let r1 = 0n;
    let feeTotal = 30;

    try {
      const res = (await client.readContract({
        address: pool.address as Address,
        abi: poolReadAbi,
        functionName: "getReserves",
      })) as readonly [bigint, bigint];
      r0 = res[0];
      r1 = res[1];
    } catch {
      /* pool may have been created but not fully usable yet */
    }

    try {
      const tup = (await client.readContract({
        address: feeManager,
        abi: feeReadAbi,
        functionName: "getEffectivePoolFees",
        args: [pool.address as Address],
      })) as readonly [number, number, number, number, number];
      feeTotal = Number(tup[0]);
    } catch {
      /* keep default */
    }

    out.push({
      ...pool,
      reserve0: r0.toString(),
      reserve1: r1.toString(),
      feeTotalBps: feeTotal,
    });
  }
  return out;
}

export async function indexOnce() {
  const deployment = readDeployment();
  fs.mkdirSync(process.env.RESERVEX_INDEXER_OUT ?? path.join(root, "apps", "indexer", "data"), { recursive: true });

  const chain = defineChain({
    id: deployment.chainId,
    name: "reservex-indexer",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: { default: { http: [rpcUrl] } },
  });

  const client = createPublicClient({ chain, transport: http(rpcUrl) });
  const rpcChainId = await withRetries(async () => Number(await client.getChainId()));
  if (rpcChainId !== deployment.chainId) {
    throw new Error(`Indexer: chainId en deployment (${deployment.chainId}) != RPC (${rpcChainId}). Revisá INDEXER_RPC_URL / deployments.`);
  }
  const latestBlock = await withRetries(async () => client.getBlockNumber());
  const confirmations = BigInt(process.env.INDEXER_CONFIRMATIONS ?? "12");
  const reorgBuffer = BigInt(process.env.INDEXER_REORG_BUFFER ?? "64");
  const envFrom = BigInt(process.env.FROM_BLOCK ?? "0");
  const fullRescan = process.env.INDEXER_FULL_RESCAN === "1";

  const safe = latestBlock >= confirmations ? latestBlock - confirmations : 0n;

  const prev = (await loadPreviousSnapshot(deployment.chainId)) as {
    swaps?: Array<{ blockNumber: string; dedupeKey: string }>;
    liquidityEvents?: Array<{ blockNumber: string; dedupeKey: string }>;
    treasuryEvents?: Array<{ blockNumber: string; dedupeKey: string }>;
    poolRegistry?: Record<string, PoolRegistryEntry>;
    confirmedSafeBlock?: string;
  } | null;

  let fromBlock: bigint;
  let startMerge: bigint;

  if (prev && !fullRescan && prev.confirmedSafeBlock) {
    const prevSafe = BigInt(prev.confirmedSafeBlock);
    startMerge = maxBigint3(envFrom, safe - reorgBuffer, prevSafe - reorgBuffer);
    fromBlock = startMerge;
  } else {
    startMerge = envFrom;
    fromBlock = envFrom;
  }

  if (fromBlock > safe) {
    console.log("Nada que indexar (fromBlock > safe). safe=", safe.toString());
    return;
  }

  const factory = deployment.contracts.factory as Address;
  const treasury = deployment.contracts.treasury as Address;
  const feeManager = deployment.contracts.feeManager as Address;

  const poolCreatedLogs = await client.getLogs({
    address: factory,
    event: parseAbiItem("event PoolCreated(address indexed token0, address indexed token1, address pool, uint256 index)"),
    fromBlock,
    toBlock: safe,
  });

  const discovered: PoolRegistryEntry[] = poolCreatedLogs.map((log) => {
    const t0a = String(log.args.token0);
    const t1a = String(log.args.token1);
    const poolAddr = String(log.args.pool);
    const t0 = tokenMetaByAddress(deployment, t0a);
    const t1 = tokenMetaByAddress(deployment, t1a);
    return {
      id: poolIdFromTokens(t0.symbol, t1.symbol),
      address: poolAddr,
      token0Address: t0a,
      token1Address: t1a,
      token0: t0.symbol,
      token1: t1.symbol,
      riskCategory: 0,
    };
  });

  const poolRegistry = mergePoolRegistry(prev?.poolRegistry, deployment, discovered);
  const poolsArr = Object.values(poolRegistry);
  const poolAddresses = poolsArr.map((p) => p.address as Address);

  const swapLogs = poolAddresses.length
    ? await client.getLogs({
        address: poolAddresses,
        event: parseAbiItem(
          "event SwapExecuted(address indexed sender, address indexed tokenIn, uint256 amountIn, uint256 amountOut, address indexed to)",
        ),
        fromBlock,
        toBlock: safe,
      })
    : [];

  const liquidityAddedLogs = poolAddresses.length
    ? await client.getLogs({
        address: poolAddresses,
        event: parseAbiItem("event LiquidityAdded(address indexed provider, uint256 amount0, uint256 amount1, uint256 liquidity)"),
        fromBlock,
        toBlock: safe,
      })
    : [];

  const liquidityRemovedLogs = poolAddresses.length
    ? await client.getLogs({
        address: poolAddresses,
        event: parseAbiItem("event LiquidityRemoved(address indexed provider, uint256 amount0, uint256 amount1, uint256 liquidity)"),
        fromBlock,
        toBlock: safe,
      })
    : [];

  const treasuryLogs = await client.getLogs({
    address: treasury,
    event: parseAbiItem("event TreasuryDeposit(address indexed token, uint256 amount, uint8 indexed fund, address indexed payer)"),
    fromBlock,
    toBlock: safe,
  });

  const swapsIncoming = swapLogs.map((log) => ({
    dedupeKey: `${log.transactionHash}:${log.logIndex}`,
    txHash: log.transactionHash,
    pool: log.address,
    sender: log.args.sender,
    tokenIn: tokenSymbolByAddress(deployment, String(log.args.tokenIn)),
    amountIn: log.args.amountIn?.toString(),
    amountOut: log.args.amountOut?.toString(),
    to: log.args.to,
    blockNumber: log.blockNumber.toString(),
  }));

  const liqIncoming = [
    ...liquidityAddedLogs.map((log) => ({
      dedupeKey: `${log.transactionHash}:${log.logIndex}`,
      kind: "added" as const,
      txHash: log.transactionHash,
      pool: log.address,
      args: stringifyBigints(log.args),
      blockNumber: log.blockNumber.toString(),
    })),
    ...liquidityRemovedLogs.map((log) => ({
      dedupeKey: `${log.transactionHash}:${log.logIndex}`,
      kind: "removed" as const,
      txHash: log.transactionHash,
      pool: log.address,
      args: stringifyBigints(log.args),
      blockNumber: log.blockNumber.toString(),
    })),
  ];

  const treasuryIncoming = treasuryLogs.map((log) => ({
    dedupeKey: `${log.transactionHash}:${log.logIndex}`,
    txHash: log.transactionHash,
    token: tokenSymbolByAddress(deployment, String(log.args.token)),
    amount: log.args.amount?.toString(),
    fund: log.args.fund?.toString(),
    payer: log.args.payer,
    blockNumber: log.blockNumber.toString(),
  }));

  let swaps;
  let liquidityEvents;
  let treasuryEvents;

  const canMerge = Boolean(prev && !fullRescan && prev.confirmedSafeBlock);

  if (canMerge && prev) {
    swaps = mergeEvents(normalizeForMerge(prev.swaps), startMerge, safe, swapsIncoming);
    liquidityEvents = mergeEvents(normalizeForMerge(prev.liquidityEvents), startMerge, safe, liqIncoming);
    treasuryEvents = mergeEvents(normalizeForMerge(prev.treasuryEvents), startMerge, safe, treasuryIncoming);
  } else {
    swaps = swapsIncoming.sort((a, b) => Number(BigInt(a.blockNumber) - BigInt(b.blockNumber)));
    liquidityEvents = liqIncoming.sort((a, b) => Number(BigInt(a.blockNumber) - BigInt(b.blockNumber)));
    treasuryEvents = treasuryIncoming.sort((a, b) => Number(BigInt(a.blockNumber) - BigInt(b.blockNumber)));
  }

  const enrichedPools = await enrichPoolsWithReserves(client, feeManager, poolsArr);

  const liq = liquidityEvents as { kind?: string }[];
  const metrics = {
    poolCreated: poolCreatedLogs.length,
    swaps: swaps.length,
    liquidityAdded: liq.filter((e) => e.kind === "added").length,
    liquidityRemoved: liq.filter((e) => e.kind === "removed").length,
    treasuryDeposits: treasuryEvents.length,
  };

  const state = {
    indexedAt: new Date().toISOString(),
    chainId: deployment.chainId,
    latestBlock: latestBlock.toString(),
    confirmedSafeBlock: safe.toString(),
    indexerConfig: {
      confirmations: Number(confirmations),
      reorgBuffer: Number(reorgBuffer),
      fromBlock: fromBlock.toString(),
      toBlock: safe.toString(),
    },
    poolRegistry,
    pools: enrichedPools,
    metrics,
    swaps,
    liquidityEvents,
    treasuryEvents,
  };

  await persistSnapshot(deployment.chainId, state);
  await saveCursor(deployment.chainId, safe);

  const outFile = path.join(process.env.RESERVEX_INDEXER_OUT ?? path.join(root, "apps", "indexer", "data"), "indexed-state.json");
  console.log(`Indexed safe=${safe.toString()} latest=${latestBlock.toString()} -> ${outFile}`);
}

async function main() {
  const loop = process.env.INDEXER_LOOP === "1";
  const intervalMs = Number(process.env.INDEXER_POLL_MS ?? "15000");
  do {
    await indexOnce();
    if (!loop) break;
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  } while (true);
}

function maxBigint3(a: bigint, b: bigint, c: bigint): bigint {
  return a > b ? (a > c ? a : c) : b > c ? b : c;
}

function stringifyBigints<T>(value: T): T {
  return JSON.parse(
    JSON.stringify(value, (_key, v) => {
      if (typeof v === "bigint") return v.toString();
      return v;
    }),
  ) as T;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
