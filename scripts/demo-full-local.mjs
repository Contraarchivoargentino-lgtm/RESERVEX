#!/usr/bin/env node
/**
 * Orquesta demo local Hardhat: dependencias, RPC 31337, deploy-local, validate-deployment.
 * No levanta el nodo: debe correr `npx hardhat node` en otra terminal.
 *
 * Uso: node scripts/demo-full-local.mjs
 * Env: RESERVEX_LOCAL_RPC_URL (default http://127.0.0.1:8545)
 */
import fs from "node:fs";
import path from "node:path";
import {
  repoRoot,
  row,
  statusLabel,
  rpcChainId,
  hasCmd,
  run,
  printBox,
} from "./lib/demo-common.mjs";

const LOCAL_RPC = process.env.RESERVEX_LOCAL_RPC_URL?.trim() || "http://127.0.0.1:8545";

async function main() {
  console.log("\n[full-local-demo] ReserveX — demo local (Hardhat)\n");

  row(statusLabel("OK"), "repo", repoRoot);

  try {
    run("node -v", { stdio: "pipe" });
    row(statusLabel("OK"), "node", "disponible");
  } catch {
    row(statusLabel("FAIL"), "node", "no encontrado");
    process.exit(1);
  }

  try {
    run("npm -v", { stdio: "pipe" });
    row(statusLabel("OK"), "npm", "disponible");
  } catch {
    row(statusLabel("FAIL"), "npm", "no encontrado");
    process.exit(1);
  }

  if (hasCmd("cast")) row(statusLabel("OK"), "cast", "disponible");
  else row(statusLabel("WARN"), "cast", "opcional — instalá foundry para validaciones extra");

  let chainId;
  try {
    chainId = await rpcChainId(LOCAL_RPC);
    if (chainId !== 31337) {
      row(statusLabel("WARN"), "RPC chainId", `esperado 31337, obtuve ${chainId} en ${LOCAL_RPC}`);
    } else {
      row(statusLabel("OK"), "RPC localhost", `${LOCAL_RPC} chainId=31337`);
    }
  } catch (e) {
    row(
      statusLabel("FAIL"),
      "RPC localhost",
      `no responde (${e instanceof Error ? e.message : e}). En otra terminal: cd contracts && npx hardhat node`,
    );
    printBox("Siguiente paso manual", [
      "1. cd contracts && npx hardhat node",
      `2. Reintentá: make full-local-demo`,
    ]);
    process.exit(1);
  }

  const contractsDir = path.join(repoRoot, "contracts");
  if (!fs.existsSync(path.join(contractsDir, "package.json"))) {
    row(statusLabel("FAIL"), "contracts/", "no encontrado");
    process.exit(1);
  }

  printBox("Deploy + mocks + pools + liquidez + generated", [
    "Ejecutando: npx hardhat run scripts/deploy-local.ts --network localhost",
    `RESERVEX_RPC_URL=${LOCAL_RPC}`,
    "Opcional: export RESERVEX_EXPECT_CHAIN_ID=31337 para forzar coincidencia de chainId.",
  ]);

  try {
    const deployEnv = { ...process.env, RESERVEX_RPC_URL: LOCAL_RPC };
    if (process.env.RESERVEX_EXPECT_CHAIN_ID?.trim()) {
      deployEnv.RESERVEX_EXPECT_CHAIN_ID = process.env.RESERVEX_EXPECT_CHAIN_ID.trim();
    }
    run(`npx hardhat run scripts/deploy-local.ts --network localhost`, {
      cwd: contractsDir,
      env: deployEnv,
    });
    row(statusLabel("OK"), "deploy-local", "completado");
  } catch {
    row(statusLabel("FAIL"), "deploy-local", "revisá logs arriba");
    process.exit(1);
  }

  printBox("validate-deployment (perfil localhost)", [
    "RESERVEX_DEPLOYMENT_PROFILE=localhost",
    `RESERVEX_RPC_URL=${LOCAL_RPC}`,
  ]);

  try {
    run("npx hardhat run scripts/validate-deployment.ts", {
      cwd: contractsDir,
      env: {
        ...process.env,
        RESERVEX_DEPLOYMENT_PROFILE: "localhost",
        RESERVEX_RPC_URL: LOCAL_RPC,
      },
    });
    row(statusLabel("OK"), "validate-deployment", "localhost");
  } catch {
    row(statusLabel("FAIL"), "validate-deployment");
    process.exit(1);
  }

  printBox("Servicios (terminales separadas)", [
    "Indexer CDK/perfil local:",
    "  RESERVEX_DEPLOYMENT_PROFILE=localhost RESERVEX_RPC_URL=" + LOCAL_RPC + " make indexer-start-localhost",
    "API Express:",
    "  RESERVEX_DEPLOYMENT_PROFILE=localhost RESERVEX_RPC_URL=" + LOCAL_RPC + " make api-start",
    "Web Next:",
    "  RESERVEX_DEPLOYMENT_PROFILE=localhost RESERVEX_RPC_URL=" + LOCAL_RPC + " RESERVEX_CHAIN_ID=31337 make web-dev",
  ]);

  printBox("URLs", [
    "Web:    http://localhost:3010",
    "API:    http://127.0.0.1:4000/health",
    "RPC:    " + LOCAL_RPC,
  ]);

  printBox("Checklist manual (wallet)", [
    "Importar red Local Hardhat / chainId 31337 (cuenta del nodo).",
    "Tokens: ver Pools o lista desde deployment.",
    "Swap: interfaz Swap con slippage y red correcta.",
    "Treasury: vista Treasury / indexer si corre.",
    "Admin: /admin (sesión dev) — economía en /admin/economics.",
    "Arbitraje: oportunidades informativas + disclaimers.",
    "Estado global: make demo-status",
  ]);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
