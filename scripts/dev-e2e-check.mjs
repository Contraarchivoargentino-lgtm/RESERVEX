#!/usr/bin/env node
/**
 * Verificación no destructiva del MVP (toolchain, contratos, deployments, generados, typecheck).
 * Uso: node scripts/dev-e2e-check.mjs
 * Opcional: CHECK_API_HEALTH=1 — intenta GET http://127.0.0.1:4000/health
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function validateDeploymentJson(jsonPath, data) {
  const zero = "0x0000000000000000000000000000000000000000";
  if (!data || typeof data !== "object") return `${jsonPath}: inválido`;
  const contracts = data.contracts;
  if (!contracts || typeof contracts !== "object") return `${jsonPath}: falta contracts`;
  for (const k of ["factory", "router", "feeManager", "riskManager", "treasury", "arbitrageExecutor"]) {
    const v = contracts[k];
    if (typeof v !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(v) || v.toLowerCase() === zero) {
      return `${jsonPath}: contracts.${k} inválido`;
    }
  }
  const tokens = data.tokens;
  if (!tokens || typeof tokens !== "object" || Object.keys(tokens).length === 0) return `${jsonPath}: tokens vacío`;
  const pools = data.pools;
  if (!pools || typeof pools !== "object" || Object.keys(pools).length === 0) return `${jsonPath}: pools vacío`;
  return null;
}

function fail(msg) {
  console.error("[dev-e2e-check] FAIL:", msg);
  process.exit(1);
}

function pass(msg) {
  console.log("[dev-e2e-check] OK:", msg);
}

function mustExist(p, label) {
  if (!fs.existsSync(p)) fail(`Falta ${label}: ${p}`);
  pass(`${label}`);
}

async function main() {
  try {
    execSync("node -v", { cwd: root, stdio: "pipe" });
  } catch {
    fail("Node no disponible");
  }
  pass("node");

  try {
    execSync("npm -v", { cwd: root, stdio: "pipe" });
  } catch {
    fail("npm no disponible");
  }
  pass("npm");

  pass("hardhat compile + export-abis…");
  execSync("npx hardhat compile && npx hardhat run scripts/export-abis.ts", {
    cwd: path.join(root, "contracts"),
    stdio: "inherit",
  });

  pass("hardhat test…");
  execSync("npx hardhat test", { cwd: path.join(root, "contracts"), stdio: "inherit" });

  const localhostJson = path.join(root, "deployments", "localhost.json");
  const cdkJson = path.join(root, "deployments", "reservexCdk.json");
  mustExist(localhostJson, "deployments/localhost.json");
  mustExist(cdkJson, "deployments/reservexCdk.json");

  for (const j of [localhostJson, cdkJson]) {
    let raw;
    try {
      raw = JSON.parse(fs.readFileSync(j, "utf8"));
    } catch {
      fail(`JSON ilegible: ${j}`);
    }
    const err = validateDeploymentJson(j, raw);
    if (err) fail(err);
    pass(`validación crítica: ${path.basename(j)}`);
  }

  const gen = [
    path.join(root, "apps", "web", "src", "generated", "reservex-deployment-localhost.ts"),
    path.join(root, "apps", "web", "src", "generated", "reservex-deployment-cdk.ts"),
    path.join(root, "apps", "web", "src", "generated", "reservex-local.ts"),
    path.join(root, "apps", "web", "src", "generated", "reservex-contract-abis.ts"),
  ];
  for (const g of gen) mustExist(g, path.relative(root, g));

  const webEnvLocal = path.join(root, "apps", "web", ".env.local");
  if (!fs.existsSync(webEnvLocal)) {
    console.warn("[dev-e2e-check] AVISO: no hay apps/web/.env.local (opcional; usá env.example como guía)");
  } else pass("apps/web/.env.local presente");

  const rpc =
    process.env.RESERVEX_RPC_URL ||
    process.env.RESERVEX_CDK_L2_RPC_URL ||
    process.env.INDEXER_RPC_URL ||
    "";
  if (rpc) {
    pass(`probando RPC eth_chainId (${rpc})…`);
    try {
      const res = await fetch(rpc, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
      });
      const j = await res.json();
      const hex = j.result;
      if (!hex || typeof hex !== "string") fail("eth_chainId sin result");
      const id = Number.parseInt(hex, 16);
      pass(`RPC responde chainId=${id}`);
      const expect =
        process.env.RESERVEX_CHAIN_ID ||
        process.env.RESERVEX_CDK_CHAIN_ID ||
        process.env.NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID ||
        "";
      if (expect && String(id) !== String(expect)) {
        console.warn(`[dev-e2e-check] AVISO: chainId RPC ${id} != env esperado ${expect}`);
      }
    } catch (e) {
      console.warn("[dev-e2e-check] AVISO: no se pudo contactar RPC:", e instanceof Error ? e.message : e);
    }
  } else {
    console.warn("[dev-e2e-check] AVISO: sin RESERVEX_RPC_URL / RESERVEX_CDK_L2_RPC_URL — se omitió prueba RPC");
  }

  if (process.env.CHECK_API_HEALTH === "1") {
    try {
      const r = await fetch("http://127.0.0.1:4000/health");
      if (!r.ok) fail(`/health status ${r.status}`);
      pass("API Express /health");
    } catch (e) {
      console.warn("[dev-e2e-check] AVISO: API no levantada o CHECK_API_HEALTH falló:", e instanceof Error ? e.message : e);
    }
  }

  pass("web TypeScript…");
  execSync("npx tsc --noEmit -p tsconfig.json", { cwd: path.join(root, "apps", "web"), stdio: "inherit" });

  try {
    execSync("npx tsc --noEmit -p tsconfig.json", { cwd: path.join(root, "apps", "api"), stdio: "pipe" });
    pass("apps/api tsc");
  } catch {
    console.warn("[dev-e2e-check] AVISO: apps/api tsc falló (revisá tipos)");
  }

  console.log("\n[dev-e2e-check] ReserveX está vivo a nivel repo (compile, test, deployments, generados, typecheck web).\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
