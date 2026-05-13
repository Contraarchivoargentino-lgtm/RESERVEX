import "dotenv/config";
import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { createPublicClient, defineChain, http, parseAbi, parseUnits, type Address } from "viem";
import { apiHelmet, apiLimiter, safeErrorMessage } from "./security.js";

const app = express();
app.set("trust proxy", 1);
app.use(apiHelmet);
app.use(cors());
app.use(apiLimiter);
app.use(express.json({ limit: String(process.env.API_JSON_LIMIT ?? "128kb") }));

const root = path.resolve(process.cwd(), "..", "..");

function resolveDeploymentPath(): string {
  const custom = process.env.RESERVEX_DEPLOYMENT_PATH?.trim();
  if (custom) {
    return custom.startsWith("/") ? custom : path.join(root, custom);
  }
  const profile = (process.env.RESERVEX_DEPLOYMENT_PROFILE ?? "localhost").trim().toLowerCase();
  const file =
    profile === "cdk" || profile === "reservexcdk" || profile === "reservex-cdk"
      ? "reservexCdk.json"
      : "localhost.json";
  return path.join(root, "deployments", file);
}

const deploymentPath = resolveDeploymentPath();

function validateDeploymentPayload(data: unknown, sourcePath: string): string | null {
  const zero = "0x0000000000000000000000000000000000000000";
  if (!data || typeof data !== "object") return `${sourcePath}: deployment inválido`;
  const o = data as Record<string, unknown>;
  const contracts = o.contracts as Record<string, string> | undefined;
  if (!contracts || typeof contracts !== "object") return `${sourcePath}: falta contracts`;
  for (const k of ["factory", "router", "feeManager", "riskManager", "treasury", "arbitrageExecutor"]) {
    const v = contracts[k];
    if (typeof v !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(v) || v.toLowerCase() === zero) {
      return `${sourcePath}: contracts.${k} inválido`;
    }
  }
  const tokens = o.tokens as Record<string, unknown> | undefined;
  if (!tokens || typeof tokens !== "object" || Object.keys(tokens).length === 0) return `${sourcePath}: tokens vacío`;
  const pools = o.pools as Record<string, unknown> | undefined;
  if (!pools || typeof pools !== "object" || Object.keys(pools).length === 0) return `${sourcePath}: pools vacío`;
  return null;
}

const poolAbi = parseAbi([
  "function getAmountOut(address tokenIn, uint256 amountIn) view returns (uint256)",
  "function getReserves() view returns (uint256, uint256)",
]);

const treasuryAbi = parseAbi([
  "function balanceOfFund(address token, uint8 fund) view returns (uint256)",
]);

function readDeployment() {
  if (!fs.existsSync(deploymentPath)) {
    return null;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  } catch {
    return null;
  }
  const err = validateDeploymentPayload(raw, deploymentPath);
  if (err) {
    console.warn("[reservex-api]", err);
    return null;
  }
  return raw as {
    chainId: number;
    tokens?: Record<string, { address: string; decimals: number; symbol: string }>;
    pools?: Record<string, { address: string; token0: string; token1: string; riskCategory: number }>;
    contracts?: Record<string, string>;
  };
}

function rpcUrl(): string {
  return (
    process.env.RESERVEX_RPC_URL ||
    process.env.RESERVEX_CDK_L2_RPC_URL ||
    process.env.INDEXER_RPC_URL ||
    "http://127.0.0.1:8545"
  );
}

function chainId(): number {
  if (process.env.RESERVEX_CHAIN_ID) return Number(process.env.RESERVEX_CHAIN_ID);
  if (process.env.RESERVEX_CDK_CHAIN_ID) return Number(process.env.RESERVEX_CDK_CHAIN_ID);
  const d = readDeployment();
  if (d?.chainId != null) return Number(d.chainId);
  return 31337;
}

function publicClient() {
  const id = chainId();
  const rpc = rpcUrl();
  const timeout = Number(process.env.RESERVEX_RPC_TIMEOUT_MS ?? 12_000);
  return createPublicClient({
    chain: defineChain({
      id,
      name: "ReserveX Chain Devnet",
      nativeCurrency: { name: "ReserveX Gas", symbol: "RXG", decimals: 18 },
      rpcUrls: { default: { http: [rpc] } },
    }),
    transport: http(rpc, { timeout }),
  });
}

function indexerSnapshotPath() {
  return path.join(root, "apps", "indexer", "data", "indexed-state.json");
}

function tokenBySymbol(symbol: string) {
  const d = readDeployment();
  const token = d?.tokens?.[symbol];
  if (!token) throw new Error(`token_not_found:${symbol}`);
  return token;
}

function directPoolFor(fromSymbol: string, toSymbol: string) {
  const d = readDeployment();
  if (!d?.pools || !d.tokens) return null;
  const from = tokenBySymbol(fromSymbol).address.toLowerCase();
  const to = tokenBySymbol(toSymbol).address.toLowerCase();
  for (const [id, pool] of Object.entries(d.pools)) {
    const a = pool.token0.toLowerCase();
    const b = pool.token1.toLowerCase();
    if ((a === from && b === to) || (a === to && b === from)) return { id, pool };
  }
  return null;
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "reservex-api" });
});

/** División de responsabilidades BFF: Next.js vs Express (:4000). */
app.get("/meta", (_req, res) => {
  res.json({
    service: "reservex-api-express",
    port: Number(process.env.API_PORT ?? 4000),
    deploymentPath,
    nextApp: {
      urlDevDefault: "http://127.0.0.1:3010",
      routesFull: [
        "GET/POST /api/quote",
        "POST /api/build-swap",
        "POST /api/build-arbitrage",
        "GET /api/arbitrage/opportunities",
        "GET /api/deployment",
        "GET /api/tokens",
        "GET /api/treasury (si existe)",
      ],
      note: "Quote, armado de swaps y arbitraje honesto viven en Next; usá make web-dev.",
    },
    expressSubset: {
      routes: [
        "GET /health",
        "GET /meta",
        "GET /chains",
        "GET /chain-status",
        "GET /deployment",
        "GET /tokens",
        "GET /pools",
        "GET /routes",
        "GET /quote (pool getAmountOut directo)",
        "GET /treasury",
        "GET /liquidity (snapshot indexer)",
        "GET /analytics (lite)",
        "GET /arbitrage/opportunities (stub: redirige semánticamente a Next)",
      ],
      note: "Este servicio prioriza lecturas RPC + JSON de indexer; no duplicar lógica de quote compleja aquí.",
    },
  });
});

app.get("/chains", (_req, res) => {
  const d = readDeployment();
  if (!d) return res.status(503).json({ error: "no_deployment", path: deploymentPath });
  res.json({ chains: [{ chainId: d.chainId, id: "reservex-devnet", name: "ReserveX Chain / Local" }] });
});

app.get("/chain-status", async (_req, res) => {
  try {
    const client = publicClient();
    const [blockNumber, gasPrice] = await Promise.all([client.getBlockNumber(), client.getGasPrice()]);
    res.json({
      source: "rpc",
      rpcUrl: rpcUrl(),
      chainId: chainId(),
      blockNumber: blockNumber.toString(),
      gasPriceWei: gasPrice.toString(),
    });
  } catch (e) {
    res.status(502).json({ error: "rpc_error", message: safeErrorMessage(e) });
  }
});

app.get("/deployment", (_req, res) => {
  const d = readDeployment();
  if (!d) return res.status(503).json({ error: "no_deployment", path: deploymentPath });
  res.json({ path: deploymentPath, deployment: d });
});

app.get("/tokens", (_req, res) => {
  const d = readDeployment();
  if (!d?.tokens) return res.status(503).json({ error: "no_deployment" });
  res.json({ tokens: d.tokens });
});

app.get("/pools", (_req, res) => {
  const d = readDeployment();
  if (!d?.pools) return res.status(503).json({ error: "no_deployment" });
  res.json({ pools: d.pools });
});

app.get("/routes", (_req, res) => {
  const fromToken = String(_req.query.fromToken ?? "mUSDC");
  const toToken = String(_req.query.toToken ?? "mUSDT");
  const d = readDeployment();
  if (!d?.pools || !d.tokens) return res.status(503).json({ error: "no_deployment" });
  const direct = directPoolFor(fromToken, toToken);
  const routes: unknown[] = [];
  if (direct) routes.push({ type: "direct", path: [fromToken, toToken], pool: direct.id });
  for (const mid of Object.keys(d.tokens)) {
    if (mid === fromToken || mid === toToken) continue;
    const a = directPoolFor(fromToken, mid);
    const b = directPoolFor(mid, toToken);
    if (a && b) routes.push({ type: "multihop", path: [fromToken, mid, toToken], pools: [a.id, b.id] });
  }
  res.json({ fromToken, toToken, routes });
});

app.get("/quote", async (req, res) => {
  try {
    const fromToken = String(req.query.fromToken ?? "mUSDC");
    const toToken = String(req.query.toToken ?? "mUSDT");
    const amount = String(req.query.amount ?? "1000");
    const from = tokenBySymbol(fromToken);
    const to = tokenBySymbol(toToken);
    const direct = directPoolFor(fromToken, toToken);
    if (!direct) return res.status(404).json({ error: "no_route" });
    const amountIn = parseUnits(amount, from.decimals);
    const expectedOut = await publicClient().readContract({
      address: direct.pool.address as Address,
      abi: poolAbi,
      functionName: "getAmountOut",
      args: [from.address as Address, amountIn],
    });
    res.json({
      source: "rpc+pool",
      route: [fromToken, toToken],
      pool: direct.pool.address,
      amountIn: amountIn.toString(),
      expectedOut: expectedOut.toString(),
      toDecimals: to.decimals,
    });
  } catch (e) {
    res.status(400).json({ error: "quote_error", message: safeErrorMessage(e) });
  }
});

app.get("/treasury", async (_req, res) => {
  try {
    const d = readDeployment();
    if (!d?.tokens || !d.contracts?.treasury) return res.status(503).json({ error: "no_deployment" });
    const client = publicClient();
    const balances: Record<string, { treasury: string; riskFund: string; growthFund: string }> = {};
    for (const [symbol, token] of Object.entries(d.tokens)) {
      const [treasury, riskFund, growthFund] = await Promise.all([0, 1, 2].map((fund) =>
        client.readContract({
          address: d.contracts!.treasury as Address,
          abi: treasuryAbi,
          functionName: "balanceOfFund",
          args: [token.address as Address, fund],
        }),
      ));
      balances[symbol] = { treasury: treasury.toString(), riskFund: riskFund.toString(), growthFund: growthFund.toString() };
    }
    res.json({ source: "rpc+treasury", chainId: chainId(), balances });
  } catch (e) {
    res.status(502).json({ error: "treasury_error", message: safeErrorMessage(e) });
  }
});

app.get("/liquidity", (_req, res) => {
  const p = indexerSnapshotPath();
  if (!fs.existsSync(p)) {
    return res.status(503).json({ error: "indexer_required", message: "Sin apps/indexer/data/indexed-state.json" });
  }
  try {
    const raw = JSON.parse(fs.readFileSync(p, "utf8")) as { liquidityEvents?: unknown[]; indexedAt?: string };
    const recent = (raw.liquidityEvents ?? []).slice(-100);
    res.json({ source: "indexer", indexedAt: raw.indexedAt, events: recent });
  } catch {
    res.status(500).json({ error: "invalid_snapshot" });
  }
});

app.get("/analytics", (_req, res) => {
  const p = indexerSnapshotPath();
  let swaps = 0;
  let poolCount = 0;
  if (fs.existsSync(p)) {
    try {
      const raw = JSON.parse(fs.readFileSync(p, "utf8")) as { metrics?: Record<string, number>; pools?: unknown[] };
      swaps = raw.metrics?.swaps ?? 0;
      poolCount = Array.isArray(raw.pools) ? raw.pools.length : 0;
    } catch {
      /* ignore */
    }
  }
  res.json({
    source: "indexer-lite",
    note: "Para métricas admin completas usá Next /api/analytics",
    generatedAt: new Date().toISOString(),
    swapsIndexed: swaps,
    poolsIndexed: poolCount,
  });
});

app.get("/arbitrage/opportunities", (_req, res) => {
  const snap = indexerSnapshotPath();
  const hasIndexerData = fs.existsSync(snap);
  res.json({
    source: "express-lite",
    executionMode: "informational",
    executableOnChain: false,
    disclaimer:
      "El motor de oportunidades (pools internos, spreads, disclaimers) está en Next.js GET /api/arbitrage/opportunities. Este endpoint no calcula spreads.",
    nextRoute: "http://127.0.0.1:3010/api/arbitrage/opportunities",
    indexerSnapshot: snap,
    indexerSnapshotPresent: hasIndexerData,
  });
});

const port = Number(process.env.API_PORT ?? 4000);
app.listen(port, () => {
  console.log(`ReserveX API http://127.0.0.1:${port} (deployment: ${deploymentPath})`);
});
