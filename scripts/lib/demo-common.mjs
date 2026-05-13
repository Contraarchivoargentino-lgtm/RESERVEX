/**
 * Utilidades compartidas para scripts de demo ReserveX (ESM).
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const repoRoot = path.resolve(__dirname, "..", "..");

export function row(status, label, detail = "") {
  const s = status.padEnd(4);
  console.log(`${s}  ${label}${detail ? ` — ${detail}` : ""}`);
}

/** @param {"OK"|"WARN"|"FAIL"|"SKIP"} status */
export function statusLabel(s) {
  return s;
}

export async function rpcChainId(rpcUrl) {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
  });
  const j = await res.json();
  const hex = j.result;
  if (!hex || typeof hex !== "string") throw new Error("eth_chainId sin result");
  return Number.parseInt(hex, 16);
}

export function fileMtime(p) {
  try {
    return fs.statSync(p).mtimeMs;
  } catch {
    return null;
  }
}

export function safeReadEnvKeys(envPath) {
  if (!fs.existsSync(envPath)) return { exists: false, keys: [], error: "archivo ausente" };
  const raw = fs.readFileSync(envPath, "utf8");
  const keys = [];
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    keys.push(k);
  }
  return { exists: true, keys };
}

export function hasCmd(cmd) {
  try {
    execSync(`command -v ${cmd}`, { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

export function run(cmd, opts = {}) {
  return execSync(cmd, {
    cwd: opts.cwd ?? repoRoot,
    stdio: opts.stdio ?? "inherit",
    encoding: opts.encoding,
    env: { ...process.env, ...opts.env },
  });
}

export async function httpOk(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return r.ok;
  } catch {
    return false;
  }
}

export function printBox(title, lines) {
  console.log("\n╔══ " + title + " ══");
  for (const L of lines) console.log("║ " + L);
  console.log("╚══\n");
}
