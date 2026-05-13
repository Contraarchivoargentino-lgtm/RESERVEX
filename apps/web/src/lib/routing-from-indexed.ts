/**
 * Cotización y rutas usando pools con reservas on-chain (indexer / lectura directa).
 */

export type IndexedPoolLike = {
  id: string;
  /** Dirección del contrato pool (on-chain). */
  address?: string;
  riskCategory?: number;
  token0: string;
  token1: string;
  reserve0: string;
  reserve1: string;
  feeTotalBps?: number;
};

export type RouteHop = {
  poolId: string;
  tokenIn: string;
  tokenOut: string;
};

export type RouteQuote = {
  path: string[];
  hops: RouteHop[];
  expectedOut: string;
  priceImpactBps: number;
  poolFeeBps: number;
  protocolFeeBps: number;
  minimumReceived: string;
};

const BPS = 10_000;

function amountOutConstantProduct(amountIn: bigint, reserveIn: bigint, reserveOut: bigint, feeBpsTotal: number): bigint {
  if (amountIn <= 0n || reserveIn <= 0n || reserveOut <= 0n) return 0n;
  const fee = BigInt(feeBpsTotal);
  const amountInWithFee = (amountIn * (BigInt(BPS) - fee)) / BigInt(BPS);
  const num = amountInWithFee * reserveOut;
  const den = reserveIn + amountInWithFee;
  return num / den;
}

function poolReserves(pool: IndexedPoolLike, tokenIn: string): { reserveIn: bigint; reserveOut: bigint } {
  const is0 = tokenIn === pool.token0;
  const reserveIn = BigInt(is0 ? pool.reserve0 : pool.reserve1);
  const reserveOut = BigInt(is0 ? pool.reserve1 : pool.reserve0);
  return { reserveIn, reserveOut };
}

export function poolsUsableForRouting(pools: Array<Record<string, unknown>>): IndexedPoolLike[] {
  const out: IndexedPoolLike[] = [];
  for (const p of pools) {
    const r0 = p.reserve0;
    const r1 = p.reserve1;
    if (typeof r0 !== "string" || typeof r1 !== "string") continue;
    if (BigInt(r0 || "0") <= 0n || BigInt(r1 || "0") <= 0n) continue;
    out.push({
      id: String(p.id),
      address: typeof p.address === "string" ? p.address : undefined,
      token0: String(p.token0),
      token1: String(p.token1),
      reserve0: r0,
      reserve1: r1,
      feeTotalBps: typeof p.feeTotalBps === "number" ? p.feeTotalBps : Number(p.feeTotalBps ?? 30),
      riskCategory: typeof p.riskCategory === "number" ? p.riskCategory : Number(p.riskCategory ?? 0),
    });
  }
  return out;
}

export function getDirectRouteFromPools(pools: IndexedPoolLike[], fromSymbol: string, toSymbol: string): RouteHop[] | null {
  const pool = pools.find(
    (p) =>
      (p.token0 === fromSymbol && p.token1 === toSymbol) || (p.token1 === fromSymbol && p.token0 === toSymbol),
  );
  if (!pool) return null;
  if (pool.token0 === fromSymbol) return [{ poolId: pool.id, tokenIn: fromSymbol, tokenOut: toSymbol }];
  return [{ poolId: pool.id, tokenIn: fromSymbol, tokenOut: toSymbol }];
}

export function getUniqueSymbols(pools: IndexedPoolLike[]): string[] {
  const s = new Set<string>();
  for (const p of pools) {
    s.add(p.token0);
    s.add(p.token1);
  }
  return [...s];
}

export function getMultiHopRoutesFromPools(pools: IndexedPoolLike[], fromSymbol: string, toSymbol: string): RouteHop[][] {
  if (fromSymbol === toSymbol) return [];
  const direct = getDirectRouteFromPools(pools, fromSymbol, toSymbol);
  if (direct) return [direct];

  const routes: RouteHop[][] = [];
  for (const mid of getUniqueSymbols(pools)) {
    if (mid === fromSymbol || mid === toSymbol) continue;
    const a = getDirectRouteFromPools(pools, fromSymbol, mid);
    const b = getDirectRouteFromPools(pools, mid, toSymbol);
    if (a && b) routes.push([...a, ...b]);
  }
  return routes;
}

export function quoteRouteFromPools(
  pools: IndexedPoolLike[],
  fromSymbol: string,
  toSymbol: string,
  amountInAtomic: string | bigint,
  slippageBps: number,
  protocolFeeBps = 3,
): RouteQuote | null {
  const routes = getMultiHopRoutesFromPools(pools, fromSymbol, toSymbol);
  if (routes.length === 0) return null;

  const amount = typeof amountInAtomic === "bigint" ? amountInAtomic : BigInt(amountInAtomic || "0");
  if (amount <= 0n) return null;

  let best = { route: routes[0], out: 0n };

  for (const hops of routes) {
    let cur = amount;
    for (const hop of hops) {
      const pool = pools.find((x) => x.id === hop.poolId);
      if (!pool) {
        cur = 0n;
        break;
      }
      const { reserveIn, reserveOut } = poolReserves(pool, hop.tokenIn);
      const fee = pool.feeTotalBps ?? 30;
      cur = amountOutConstantProduct(cur, reserveIn, reserveOut, fee);
    }
    if (cur > best.out) {
      best = { route: hops, out: cur };
    }
  }

  if (best.out <= 0n) return null;

  const path = [fromSymbol, ...best.route.map((h) => h.tokenOut)];
  const min = (best.out * BigInt(BPS - slippageBps)) / BigInt(BPS);
  return {
    path,
    hops: best.route,
    expectedOut: best.out.toString(),
    priceImpactBps: estimateImpactBps(best.route, pools, amount, best.out),
    poolFeeBps: best.route.length ? (pools.find((x) => x.id === best.route[0].poolId)?.feeTotalBps ?? 30) : 30,
    protocolFeeBps,
    minimumReceived: min.toString(),
  };
}

/** Aproximación simple vs spot inicial (solo UI / API). */
function estimateImpactBps(hops: RouteHop[], pools: IndexedPoolLike[], amountIn: bigint, amountOut: bigint): number {
  if (hops.length === 0 || amountOut <= 0n) return 0;
  const pool = pools.find((x) => x.id === hops[0].poolId);
  if (!pool) return 0;
  const { reserveIn, reserveOut } = poolReserves(pool, hops[0].tokenIn);
  if (reserveIn <= 0n) return 0;
  const spot = Number(reserveOut) / Number(reserveIn);
  if (!Number.isFinite(spot) || spot <= 0) return 0;
  const exec = Number(amountOut) / Number(amountIn);
  const impact = Math.max(0, Math.round(((spot - exec) / spot) * BPS));
  return Math.min(impact, 9_999);
}
