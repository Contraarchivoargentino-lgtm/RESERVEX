#!/usr/bin/env node
/**
 * Panel OK/WARN/FAIL del estado demo. Por defecto no hace exit 1 (salvo RESERVEX_DEMO_STATUS_STRICT=1).
 */
import fs from "node:fs";
import path from "node:path";
import {
  repoRoot,
  row,
  statusLabel,
  rpcChainId,
  safeReadEnvKeys,
  fileMtime,
  httpOk,
} from "./lib/demo-common.mjs";

const strict = process.env.RESERVEX_DEMO_STATUS_STRICT === "1";
let failCount = 0;

function report(st, label, detail = "") {
  if (st === "FAIL") failCount++;
  row(st, label, detail);
}

async function checkRpc(name, url, expectedChainId) {
  if (!url) {
    report(statusLabel("SKIP"), name, "sin URL");
    return;
  }
  try {
    const id = await rpcChainId(url);
    if (expectedChainId != null && String(id) !== String(expectedChainId)) {
      report(statusLabel("WARN"), name, `chainId ${id} (esperado ${expectedChainId}) en ${url}`);
    } else {
      report(statusLabel("OK"), name, `chainId ${id} — ${url}`);
    }
  } catch (e) {
    report(statusLabel("WARN"), name, `no responde — ${e instanceof Error ? e.message : e}`);
  }
}

function readDeploymentChainId(p) {
  try {
    const j = JSON.parse(fs.readFileSync(p, "utf8"));
    return j.chainId ?? null;
  } catch {
    return null;
  }
}

function generatedSync(localJson, tsFile) {
  const jm = fileMtime(localJson);
  const tm = fileMtime(tsFile);
  if (jm == null || tm == null) return { st: "WARN", msg: "mtime no disponible" };
  if (tm + 500 < jm) return { st: "WARN", msg: "TS más viejo que JSON — ejecutá deploy o sync-web-deployments" };
  return { st: "OK", msg: "TS reciente vs JSON" };
}

async function main() {
  console.log("\n[demo-status] ReserveX — estado del sistema\n");

  const localRpc = "http://127.0.0.1:8545";
  const cdkRpc = process.env.RESERVEX_CDK_L2_RPC_URL?.trim() || "";

  const localJson = path.join(repoRoot, "deployments", "localhost.json");
  const cdkJson = path.join(repoRoot, "deployments", "reservexCdk.json");

  const cidLocal = fs.existsSync(localJson) ? readDeploymentChainId(localJson) : null;
  const cidCdk = fs.existsSync(cdkJson) ? readDeploymentChainId(cdkJson) : null;

  await checkRpc("Hardhat RPC", localRpc, cidLocal ?? 31337);
  await checkRpc("CDK RPC (env)", cdkRpc || null, cidCdk ?? undefined);

  if (fs.existsSync(localJson)) report(statusLabel("OK"), "deploy localhost.json", "existe");
  else report(statusLabel("WARN"), "deploy localhost.json", "ausente");

  if (fs.existsSync(cdkJson)) report(statusLabel("OK"), "deploy reservexCdk.json", "existe");
  else report(statusLabel("WARN"), "deploy reservexCdk.json", "ausente");

  const gen = [
    ["localhost", localJson, path.join(repoRoot, "apps", "web", "src", "generated", "reservex-deployment-localhost.ts")],
    ["cdk", cdkJson, path.join(repoRoot, "apps", "web", "src", "generated", "reservex-deployment-cdk.ts")],
  ];
  for (const [label, j, ts] of gen) {
    if (fs.existsSync(ts)) report(statusLabel("OK"), `generated ${label}`, path.basename(ts));
    else report(statusLabel("WARN"), `generated ${label}`, "ausente");
    if (fs.existsSync(j) && fs.existsSync(ts)) {
      const r = generatedSync(j, ts);
      report(statusLabel(r.st), `sync JSON↔TS (${label})`, r.msg);
    }
  }

  const shim = path.join(repoRoot, "apps", "web", "src", "generated", "reservex-local.ts");
  if (fs.existsSync(shim)) report(statusLabel("OK"), "generated shim", "reservex-local.ts");
  else report(statusLabel("WARN"), "generated shim", "ausente");

  const abis = path.join(repoRoot, "apps", "web", "src", "generated", "reservex-contract-abis.ts");
  if (fs.existsSync(abis)) {
    const sz = fs.statSync(abis).size;
    if (sz > 200) report(statusLabel("OK"), "ABIs generados", `${sz} bytes`);
    else report(statusLabel("WARN"), "ABIs generados", "archivo muy pequeño");
  } else report(statusLabel("WARN"), "ABIs generados", "ausente");

  const artifacts = path.join(repoRoot, "contracts", "artifacts");
  if (fs.existsSync(artifacts)) report(statusLabel("OK"), "contracts artifacts", "presente");
  else report(statusLabel("WARN"), "contracts artifacts", "corré npm run compile en contracts");

  if (process.env.DEMO_STATUS_INCLUDE_TESTS === "1") {
    report(statusLabel("WARN"), "tests", "DEMO_STATUS_INCLUDE_TESTS omitido en demo-status (lento) — usar make contracts-test");
  } else {
    report(statusLabel("SKIP"), "tests", "definí DEMO_STATUS_INCLUDE_TESTS=1 para instrucciones (no se ejecutan aquí)");
  }

  if (await httpOk("http://127.0.0.1:4000/health")) report(statusLabel("OK"), "API /health", "4000");
  else report(statusLabel("WARN"), "API /health", "no responde (levantá make api-start)");

  if (await httpOk("http://127.0.0.1:4000/meta")) report(statusLabel("OK"), "API /meta", "4000");
  else report(statusLabel("WARN"), "API /meta", "no responde");

  const nextBase = "http://127.0.0.1:3010";
  for (const route of ["/api/chain-status", "/api/deployment", "/api/treasury"]) {
    if (await httpOk(nextBase + route)) report(statusLabel("OK"), `Next ${route}`, "3010");
    else report(statusLabel("WARN"), `Next ${route}`, "no responde (levantá make web-dev)");
  }

  const snap = path.join(repoRoot, "apps", "indexer", "data", "indexed-state.json");
  if (fs.existsSync(snap)) {
    try {
      const j = JSON.parse(fs.readFileSync(snap, "utf8"));
      report(
        statusLabel("OK"),
        "indexer snapshot",
        `latestBlock=${j.latestBlock ?? j.lastBlock ?? "?"} chainId=${j.chainId ?? "?"}`,
      );
    } catch {
      report(statusLabel("WARN"), "indexer snapshot", "JSON ilegible");
    }
  } else {
    report(statusLabel("WARN"), "indexer snapshot", "sin archivo — make indexer-start-localhost o indexer-start-cdk");
  }

  const webEnv = path.join(repoRoot, "apps", "web", ".env.local");
  const envInfo = safeReadEnvKeys(webEnv);
  if (!envInfo.exists) {
    report(statusLabel("WARN"), "web .env.local", envInfo.error ?? "ausente");
  } else {
    const keys = new Set(envInfo.keys);
    if (keys.has("RESERVEX_DEPLOYMENT_PROFILE") || keys.has("RESERVEX_DEPLOYMENT_PATH")) {
      report(
        statusLabel("OK"),
        "env deployment routing",
        keys.has("RESERVEX_DEPLOYMENT_PATH") ? "RESERVEX_DEPLOYMENT_PATH" : "RESERVEX_DEPLOYMENT_PROFILE",
      );
    } else {
      report(statusLabel("WARN"), "env deployment routing", "falta PROFILE o PATH en .env.local");
    }
    for (const k of [
      "NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK",
      "NEXT_PUBLIC_RESERVEX_CDK_RPC_URL",
      "NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID",
      "RESERVEX_RPC_URL",
      "RESERVEX_CHAIN_ID",
    ]) {
      if (keys.has(k)) report(statusLabel("OK"), `env ${k}`, "definido");
    }
    if (!keys.has("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID")) {
      report(statusLabel("WARN"), "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID", "vacío puede romper build prod");
    }
  }

  const profile = (process.env.RESERVEX_DEPLOYMENT_PROFILE ?? "(no env shell)").trim();
  report(statusLabel("INFO"), "RESERVEX_DEPLOYMENT_PROFILE (shell)", profile);

  console.log("");
  if (strict && failCount > 0) {
    console.error(`[demo-status] FAIL: ${failCount} ítem(es) en modo estricto`);
    process.exit(1);
  }
  console.log("[demo-status] Fin.\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
