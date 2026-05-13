#!/usr/bin/env node
/**
 * Ejecuta Slither si está en PATH; si no existe, sale 0 (modo “opcional”).
 * Si Slither corre y reporta hallazgos con código ≠ 0, se propaga el código de salida.
 */
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const cwd = path.resolve(__dirname, "..");
const config = path.join(cwd, "slither.config.json");

const whichCmd = process.platform === "win32" ? "where" : "which";
const which = spawnSync(whichCmd, ["slither"], { encoding: "utf8" });
if (which.status !== 0) {
  console.log("[security:slither] slither no encontrado en PATH; omitido.");
  process.exit(0);
}

const args = [".", "--hardhat-ignore-compile"];
if (fs.existsSync(config)) {
  args.push("--config-file", "slither.config.json");
}

const r = spawnSync("slither", args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
process.exit(r.status === 0 ? 0 : r.status ?? 1);
