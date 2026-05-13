import { getTokenBySymbol, MOCK_POOLS, type MockPool } from "@/lib/mock-data";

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

function poolReserves(pool: MockPool, tokenIn: string): { reserveIn: bigint; reserveOut: bigint } {
  const is0 = tokenIn === pool.token0.symbol;
  const reserveIn = BigInt(is0 ? pool.reserve0 : pool.reserve1);
  const reserveOut = BigInt(is0 ? pool.reserve1 : pool.reserve0);
  return { reserveIn, reserveOut };
}

/** Ruta directa entre dos símbolos si existe pool en datos mock. */
export function getDirectRoute(fromSymbol: string, toSymbol: string): RouteHop[] | null {
  const pool = MOCK_POOLS.find(
    (p) =>
      (p.token0.symbol === fromSymbol && p.token1.symbol === toSymbol) ||
      (p.token1.symbol === fromSymbol && p.token0.symbol === toSymbol),
  );
  if (!pool) return null;
  if (pool.token0.symbol === fromSymbol) {
    return [{ poolId: pool.id, tokenIn: fromSymbol, tokenOut: toSymbol }];
  }
  return [{ poolId: pool.id, tokenIn: fromSymbol, tokenOut: toSymbol }];
}

/** Rutas multi-hop simples (2 saltos) vía stable intermedia. */
export function getMultiHopRoutes(fromSymbol: string, toSymbol: string): RouteHop[][] {
  if (fromSymbol === toSymbol) return [];
  const direct = getDirectRoute(fromSymbol, toSymbol);
  if (direct) return [direct];

  const intermediates = ["mUSDC", "mUSDT", "mDAI"];
  const routes: RouteHop[][] = [];
  for (const mid of intermediates) {
    if (mid === fromSymbol || mid === toSymbol) continue;
    const a = getDirectRoute(fromSymbol, mid);
    const b = getDirectRoute(mid, toSymbol);
    if (a && b) routes.push([...a, ...b]);
  }
  return routes;
}

export function quoteRoute(
  fromSymbol: string,
  toSymbol: string,
  amountIn: string,
  slippageBps: number,
  poolFeeBps = 10,
  protocolFeeBps = 3,
): RouteQuote | null {
  const routes = getMultiHopRoutes(fromSymbol, toSymbol);
  if (routes.length === 0) return null;

  const from = getTokenBySymbol(fromSymbol);
  const to = getTokenBySymbol(toSymbol);
  if (!from || !to) return null;

  const amount = BigInt(amountIn);

  const best = { route: routes[0], out: 0n };

  for (const hops of routes) {
    let cur = amount;
    for (const hop of hops) {
      const pool = MOCK_POOLS.find((p) => p.id === hop.poolId)!;
      const { reserveIn, reserveOut } = poolReserves(pool, hop.tokenIn);
      cur = amountOutConstantProduct(cur, reserveIn, reserveOut, poolFeeBps);
    }
    if (cur > best.out) {
      best.route = hops;
      best.out = cur;
    }
  }

  const path = [fromSymbol, ...best.route.map((h) => h.tokenOut)];
  const min = (best.out * BigInt(BPS - slippageBps)) / BigInt(BPS);
  return {
    path,
    hops: best.route,
    expectedOut: best.out.toString(),
    priceImpactBps: 4,
    poolFeeBps,
    protocolFeeBps,
    minimumReceived: min.toString(),
  };
}

export function calculatePriceImpactBps(): number {
  return 4;
}

export function calculateProtocolFee(amountIn: bigint, protocolFeeBps: number): bigint {
  return (amountIn * BigInt(protocolFeeBps)) / BigInt(BPS);
}

export function calculateMinimumReceived(expectedOut: bigint, slippageBps: number): bigint {
  return (expectedOut * BigInt(BPS - slippageBps)) / BigInt(BPS);
}

export function buildSwapTransaction(quote: RouteQuote): `0x${string}` {
  const payload = `swap|${quote.path.join(">")}|min:${quote.minimumReceived}`;
  const hex = Array.from(new TextEncoder().encode(payload), (b) => b.toString(16).padStart(2, "0")).join("");
  return `0x${hex}` as `0x${string}`;
}

/** Ordena cotizaciones por salida esperada (mayor primero). */
export function rankRoutes(fromSymbol: string, toSymbol: string, amountIn: string, slippageBps: number): RouteQuote[] {
  const hopsList = getMultiHopRoutes(fromSymbol, toSymbol);
  const quotes: RouteQuote[] = [];
  const seen = new Set<string>();
  for (const hops of hopsList) {
    const q = quoteRouteFromHops(fromSymbol, toSymbol, amountIn, slippageBps, hops);
    if (!q) continue;
    const k = q.hops.map((h) => h.poolId).join("|");
    if (seen.has(k)) continue;
    seen.add(k);
    quotes.push(q);
  }
  return quotes.sort((a, b) => (BigInt(b.expectedOut) > BigInt(a.expectedOut) ? 1 : BigInt(b.expectedOut) < BigInt(a.expectedOut) ? -1 : 0));
}

function quoteRouteFromHops(
  fromSymbol: string,
  toSymbol: string,
  amountIn: string,
  slippageBps: number,
  hops: RouteHop[],
  poolFeeBps = 10,
  protocolFeeBps = 3,
): RouteQuote | null {
  const from = getTokenBySymbol(fromSymbol);
  const to = getTokenBySymbol(toSymbol);
  if (!from || !to) return null;
  let cur = BigInt(amountIn);
  for (const hop of hops) {
    const pool = MOCK_POOLS.find((p) => p.id === hop.poolId);
    if (!pool) return null;
    const { reserveIn, reserveOut } = poolReserves(pool, hop.tokenIn);
    cur = amountOutConstantProduct(cur, reserveIn, reserveOut, poolFeeBps);
  }
  const path = [fromSymbol, ...hops.map((h) => h.tokenOut)];
  const min = (cur * BigInt(BPS - slippageBps)) / BigInt(BPS);
  return {
    path,
    hops,
    expectedOut: cur.toString(),
    priceImpactBps: calculatePriceImpactBps(),
    poolFeeBps,
    protocolFeeBps,
    minimumReceived: min.toString(),
  };
}
