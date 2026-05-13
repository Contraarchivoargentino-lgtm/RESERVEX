#!/usr/bin/env node
/**
 * Limpieza segura para demos. Sin RESERVEX_DEMO_RESET_CONFIRM=1 solo lista acciones.
 *
 * Env:
 *   RESERVEX_DEMO_RESET_CONFIRM=1 — permite borrados recuperables.
 *   RESERVEX_DEMO_RESET_INDEXER=1 — borra apps/indexer/data/indexed-state.json (default 1 si CONFIRM).
 *   RESERVEX_DEMO_RESET_NEXT_CACHE=1 — rm -rf apps/web/.next
 *   RESERVEX_DEMO_RESET_HARDHAT_CACHE=1 — rm -rf contracts/cache artifacts (¡peligroso para tiempo de rebuild!)
 *   RESERVEX_DEMO_RESET_CHAIN=1 — ejecuta make chain-down (muy destructivo; requiere CONFIRM=1 y esta flag)
 *
 * Nunca borra .env ni .env.local.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { repoRoot, printBox } from "./lib/demo-common.mjs";

function rmFile(p) {
  if (fs.existsSync(p)) {
    fs.rmSync(p);
    console.log("  eliminado:", p);
  }
}

function rmDir(p) {
  if (fs.existsSync(p)) {
    fs.rmSync(p, { recursive: true, force: true });
    console.log("  eliminado árbol:", p);
  }
}

function main() {
  const confirm = process.env.RESERVEX_DEMO_RESET_CONFIRM === "1";

  const indexerOut =
    process.env.RESERVEX_INDEXER_OUT?.trim() || path.join(repoRoot, "apps", "indexer", "data");
  const stateFile = path.join(indexerOut, "indexed-state.json");

  printBox("demo-reset — acciones posibles", [
    `1) Snapshot indexer: ${stateFile}`,
    `2) Next cache: ${path.join(repoRoot, "apps", "web", ".next")}`,
    `3) Hardhat cache/artifacts (opcional, lento de regenerar)`,
    `4) chain-down (destruye enclave Kurtosis) — solo con RESERVEX_DEMO_RESET_CHAIN=1`,
    "",
    "NO se borran: contracts/.env, apps/web/.env.local, secretos.",
  ]);

  if (!confirm) {
    console.log("\nPara ejecutar: RESERVEX_DEMO_RESET_CONFIRM=1 make demo-reset\n");
    console.log("Opciones adicionales: RESERVEX_DEMO_RESET_NEXT_CACHE=1, RESERVEX_DEMO_RESET_HARDHAT_CACHE=1\n");
    process.exit(0);
  }

  const doIndexer = process.env.RESERVEX_DEMO_RESET_INDEXER !== "0";
  if (doIndexer) {
    console.log("\n[indexer snapshot]");
    rmFile(stateFile);
  }

  if (process.env.RESERVEX_DEMO_RESET_NEXT_CACHE === "1") {
    console.log("\n[Next .next]");
    rmDir(path.join(repoRoot, "apps", "web", ".next"));
  }

  if (process.env.RESERVEX_DEMO_RESET_HARDHAT_CACHE === "1") {
    console.log("\n[Hardhat cache + artifacts]");
    rmDir(path.join(repoRoot, "contracts", "cache"));
    rmDir(path.join(repoRoot, "contracts", "artifacts"));
    console.log("  (corrég después: cd contracts && npm run compile)");
  }

  if (process.env.RESERVEX_DEMO_RESET_CHAIN === "1") {
    console.log("\n[chain-down Kurtosis]");
    execSync("make chain-down", { cwd: repoRoot, stdio: "inherit" });
  }

  console.log("\n[demo-reset] Listo.\n");
}

main();
