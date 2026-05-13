#!/usr/bin/env node
/**
 * Guía/orquestación demo CDK native-gas. Por defecto NO corre chain-up (lento / requiere Docker).
 *
 * Env:
 *   RESERVEX_DEMO_ASSUME_CHAIN_UP=1 — la cadena ya está levantada; continuar con RPC desde print-l2-rpc o env.
 *   RESERVEX_CDK_L2_RPC_URL — si ya conocés el RPC.
 *   RESERVEX_DEMO_WRITE_ENV_SUGGESTIONS=1 — escribe contracts/.env.demo-suggested y apps/web/.env.local.demo-suggested (sin secretos).
 */
import { execSync } from "node:child_process";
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

function isArmMac() {
  if (process.platform !== "darwin") return false;
  try {
    return execSync("uname -m", { encoding: "utf8" }).trim() === "arm64";
  } catch {
    return false;
  }
}

async function tryDocker() {
  try {
    execSync("docker info", { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

function tryKurtosis() {
  return hasCmd("kurtosis");
}

function printL2RpcFromScript() {
  const script = path.join(repoRoot, "chain", "cdk", "scripts", "print-l2-rpc.sh");
  if (!fs.existsSync(script)) return "";
  try {
    const out = execSync(`bash "${script}"`, { cwd: repoRoot, encoding: "utf8" }).trim();
    const lines = out.split("\n").filter(Boolean);
    return lines.at(-1) ?? "";
  } catch {
    return "";
  }
}

async function main() {
  console.log("\n[full-cdk-demo] ReserveX — demo CDK native-gas\n");

  row(statusLabel("OK"), "repo", repoRoot);

  if (isArmMac()) {
    row(
      statusLabel("WARN"),
      "Apple Silicon",
      "imágenes amd64 y prepull pueden tardar — ver docs/RXG_NATIVE_GAS.md",
    );
  }

  const dockerOk = await tryDocker();
  if (!dockerOk) row(statusLabel("WARN"), "Docker", "no responde a docker info");
  else row(statusLabel("OK"), "Docker", "ok");

  if (tryKurtosis()) row(statusLabel("OK"), "kurtosis", "CLI disponible");
  else row(statusLabel("WARN"), "kurtosis", "instalá Kurtosis para chain-up");

  const assumeUp = process.env.RESERVEX_DEMO_ASSUME_CHAIN_UP === "1";
  if (!assumeUp) {
    printBox("Cadena no levantada automáticamente", [
      "Ejecutá en terminal dedicada (puede tardar mucho la primera vez):",
      "  make chain-up-native-gas",
      "Luego:",
      "  make print-l2-env   # o  make print-l2-rpc",
      "Exportá RESERVEX_CDK_L2_RPC_URL y RESERVEX_CDK_CHAIN_ID (cast chain-id --rpc-url $RPC).",
      "Repetí este demo con:",
      "  RESERVEX_DEMO_ASSUME_CHAIN_UP=1 make full-cdk-demo",
    ]);
    process.exit(0);
  }

  let rpc = process.env.RESERVEX_CDK_L2_RPC_URL?.trim() || "";
  if (!rpc) {
    rpc = printL2RpcFromScript();
  }
  if (!rpc) {
    row(statusLabel("FAIL"), "RPC CDK", "definí RESERVEX_CDK_L2_RPC_URL o asegurá print-l2-rpc.sh");
    process.exit(1);
  }
  row(statusLabel("OK"), "RPC CDK", rpc);

  const chainIdEnv = process.env.RESERVEX_CDK_CHAIN_ID?.trim() || "";
  let chainIdRpc = null;
  try {
    chainIdRpc = await rpcChainId(rpc);
    row(statusLabel("OK"), "eth_chainId", String(chainIdRpc));
  } catch (e) {
    row(statusLabel("FAIL"), "eth_chainId", e instanceof Error ? e.message : String(e));
    process.exit(1);
  }

  if (chainIdEnv && String(chainIdRpc) !== chainIdEnv) {
    row(statusLabel("WARN"), "RESERVEX_CDK_CHAIN_ID", `env ${chainIdEnv} != RPC ${chainIdRpc}`);
  }

  const suggestContracts = [
    `# Sugerencia demo CDK (no commitear secretos)`,
    `RESERVEX_CDK_L2_RPC_URL=${rpc}`,
    `RESERVEX_CDK_CHAIN_ID=${chainIdRpc}`,
    `# RESERVEX_EXPECT_CHAIN_ID=${chainIdRpc}`,
    `# DEPLOYER_PRIVATE_KEY=...`,
  ].join("\n");

  const suggestWeb = [
    `# Sugerencia demo CDK web`,
    `RESERVEX_DEPLOYMENT_PROFILE=cdk`,
    `RESERVEX_RPC_URL=${rpc}`,
    `RESERVEX_CHAIN_ID=${chainIdRpc}`,
    `NEXT_PUBLIC_RESERVEX_CDK_RPC_URL=${rpc}`,
    `NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID=${chainIdRpc}`,
    `NEXT_PUBLIC_RESERVEX_DATA_SOURCE=onchain`,
  ].join("\n");

  if (process.env.RESERVEX_DEMO_WRITE_ENV_SUGGESTIONS === "1") {
    const p1 = path.join(repoRoot, "contracts", ".env.demo-suggested");
    const p2 = path.join(repoRoot, "apps", "web", ".env.local.demo-suggested");
    fs.writeFileSync(p1, suggestContracts + "\n");
    fs.writeFileSync(p2, suggestWeb + "\n");
    row(statusLabel("OK"), "sugerencias", `escritas ${path.relative(repoRoot, p1)}, ${path.relative(repoRoot, p2)}`);
  } else {
    printBox("Variables sugeridas (copiar a contracts/.env y apps/web/.env.local)", [
      ...suggestContracts.split("\n"),
      "---",
      ...suggestWeb.split("\n"),
    ]);
  }

  row(
    statusLabel("WARN"),
    "funding deployer",
    "verificá saldo nativo/RXG en L2 con cast balance <DEPLOYER> --rpc-url ...",
  );

  const contractsDir = path.join(repoRoot, "contracts");
  const expectChain = process.env.RESERVEX_EXPECT_CHAIN_ID?.trim() || String(chainIdRpc);

  printBox("Deploy en reservexCdk", [
    `RESERVEX_RPC_URL=${rpc}`,
    `RESERVEX_CDK_L2_RPC_URL=${rpc}`,
    `RESERVEX_CDK_CHAIN_ID=${chainIdRpc}`,
    `RESERVEX_EXPECT_CHAIN_ID=${expectChain}`,
    "npx hardhat run scripts/deploy-local.ts --network reservexCdk",
  ]);

  try {
    run(`npx hardhat run scripts/deploy-local.ts --network reservexCdk`, {
      cwd: contractsDir,
      env: {
        ...process.env,
        RESERVEX_RPC_URL: rpc,
        RESERVEX_CDK_L2_RPC_URL: rpc,
        RESERVEX_CDK_CHAIN_ID: String(chainIdRpc),
        RESERVEX_EXPECT_CHAIN_ID: expectChain,
      },
    });
    row(statusLabel("OK"), "deploy reservexCdk", "ok");
  } catch {
    row(statusLabel("FAIL"), "deploy reservexCdk");
    process.exit(1);
  }

  try {
    run("npx hardhat run scripts/validate-deployment.ts", {
      cwd: contractsDir,
      env: {
        ...process.env,
        RESERVEX_DEPLOYMENT_PROFILE: "cdk",
        RESERVEX_RPC_URL: rpc,
        RESERVEX_CDK_L2_RPC_URL: rpc,
      },
    });
    row(statusLabel("OK"), "validate-deployment", "cdk");
  } catch {
    row(statusLabel("FAIL"), "validate-deployment");
    process.exit(1);
  }

  printBox("Servicios (terminales separadas)", [
    `RESERVEX_DEPLOYMENT_PROFILE=cdk RESERVEX_CDK_L2_RPC_URL=${rpc} make indexer-start-cdk`,
    `RESERVEX_DEPLOYMENT_PROFILE=cdk RESERVEX_RPC_URL=${rpc} make api-start`,
    `RESERVEX_DEPLOYMENT_PROFILE=cdk RESERVEX_RPC_URL=${rpc} RESERVEX_CHAIN_ID=${chainIdRpc} make web-dev`,
  ]);

  printBox("Checklist manual (CDK)", [
    "Wallet: red custom con RPC y chainId impreso arriba.",
    "Verificá contratos en explorer si está disponible (Blockscout según params).",
    "Swap, treasury, chain status en la web.",
    "make demo-status para panel OK/WARN/FAIL.",
  ]);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
