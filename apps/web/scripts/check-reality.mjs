#!/usr/bin/env node
/**
 * Verificación estática de coherencia APP_ENV / deployment / RPC (lee `.env.local` si existe).
 * No reemplaza `GET /api/runtime` con servidor en marcha.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const envPath = path.join(webRoot, ".env.local");

function loadEnv(p) {
  /** @type {Record<string, string>} */
  const o = {};
  if (!fs.existsSync(p)) return o;
  for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const m = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(t);
    if (m) o[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
  }
  return o;
}

function fail(msg) {
  console.error("[check:reality] FAIL:", msg);
  process.exit(1);
}

const env = { ...loadEnv(envPath), ...process.env };
const appEnv = (env.APP_ENV || env.NEXT_PUBLIC_APP_ENV || "local").trim().toLowerCase();
const profile = (env.RESERVEX_DEPLOYMENT_PROFILE || "localhost").trim().toLowerCase();
const rpc = (env.RESERVEX_RPC_URL || env.INDEXER_RPC_URL || env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL || "").trim();

if (!fs.existsSync(envPath)) {
  console.warn("[check:reality] Aviso: no hay apps/web/.env.local (solo lectura de variables ya exportadas en shell).");
}

if ((appEnv === "testnet" || appEnv === "production") && profile === "localhost" && !env.RESERVEX_DEPLOYMENT_PATH) {
  fail(`${appEnv}: no usar perfil localhost sin RESERVEX_DEPLOYMENT_PATH a un JSON de red pública.`);
}

if (appEnv === "testnet" || appEnv === "production") {
  if (!rpc) fail(`${appEnv}: falta RESERVEX_RPC_URL (o equivalente servidor) con endpoint no local.`);
  const bad = /127\.0\.0\.1|localhost|0\.0\.0\.0|:8545(\/|$|\?)/i.test(rpc);
  if (bad) fail(`${appEnv}: RPC (${rpc}) parece local/dev — usar endpoint testnet/mainnet acordado.`);
}

if (appEnv === "production" && env.NEXT_PUBLIC_RESERVEX_ALLOW_MOCK === "1") {
  fail("production: NEXT_PUBLIC_RESERVEX_ALLOW_MOCK no permitido.");
}

console.log("[check:reality] OK — variables coherentes para", appEnv || "local");
