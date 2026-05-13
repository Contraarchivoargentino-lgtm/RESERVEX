#!/usr/bin/env node
/**
 * Agregador ligero de sanidad: deployments JSON, opcional RPC chainId, validate-deployment, indexer snapshot.
 * Uso: node scripts/health-check.mjs
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function ok(m) {
  console.log("[health-check] OK:", m);
}

function warn(m) {
  console.warn("[health-check] AVISO:", m);
}

function fail(m) {
  console.error("[health-check] FAIL:", m);
  process.exit(1);
}

async function tryRpc(chainIdExpected) {
  const rpc =
    process.env.RESERVEX_RPC_URL?.trim() ||
    process.env.RESERVEX_CDK_L2_RPC_URL?.trim() ||
    process.env.INDEXER_RPC_URL?.trim() ||
    "";
  if (!rpc) {
    warn("Sin RPC en env — omitido eth_chainId");
    return;
  }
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
    ok(`RPC chainId=${id}`);
    if (chainIdExpected && String(id) !== String(chainIdExpected)) {
      warn(`chainId RPC ${id} != esperado env/deployment ${chainIdExpected}`);
    }
  } catch (e) {
    warn(`RPC no contactado: ${e instanceof Error ? e.message : e}`);
  }
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

async function main() {
  const localhostJson = path.join(root, "deployments", "localhost.json");
  const cdkJson = path.join(root, "deployments", "reservexCdk.json");
  if (!fs.existsSync(localhostJson)) fail(`Falta ${localhostJson}`);
  if (!fs.existsSync(cdkJson)) fail(`Falta ${cdkJson}`);
  ok("deployments localhost + reservexCdk presentes");

  const profile = (process.env.RESERVEX_DEPLOYMENT_PROFILE ?? "localhost").trim().toLowerCase();
  const active = profile === "cdk" || profile === "reservexcdk" || profile === "reservex-cdk" ? cdkJson : localhostJson;
  let chainIdExpected = "";
  try {
    const d = readJson(active);
    chainIdExpected = d.chainId != null ? String(d.chainId) : "";
  } catch {
    warn(`No se pudo leer chainId de ${active}`);
  }

  await tryRpc(chainIdExpected);

  try {
    execSync("npx hardhat run scripts/validate-deployment.ts", {
      cwd: path.join(root, "contracts"),
      stdio: "inherit",
    });
    ok("validate-deployment");
  } catch {
    fail("validate-deployment falló");
  }

  const indexerSnap = path.join(root, "apps", "indexer", "data", "indexed-state.json");
  if (fs.existsSync(indexerSnap)) ok("indexer snapshot presente");
  else warn("Sin apps/indexer/data/indexed-state.json (normal si no corrés indexer)");

  if (process.env.CHECK_API_HEALTH === "1") {
    try {
      const r = await fetch("http://127.0.0.1:4000/health");
      if (!r.ok) fail(`/health status ${r.status}`);
      ok("API Express /health");
    } catch (e) {
      warn(`API /health: ${e instanceof Error ? e.message : e}`);
    }
  }

  console.log("\n[health-check] Completado.\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
