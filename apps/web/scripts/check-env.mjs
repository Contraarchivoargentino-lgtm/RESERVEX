#!/usr/bin/env node
/**
 * Lista variables clave ausentes según `env.example` (cabecera de claves sin valor).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const example = path.join(webRoot, "env.example");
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

const keys = [];
for (const line of fs.readFileSync(example, "utf8").split("\n")) {
  const m = /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(line.trim());
  if (m) keys.push(m[1]);
}

const env = { ...loadEnv(envPath), ...process.env };
const missing = keys.filter((k) => !env[k]?.trim());

console.log("[check:env] Variables marcadas en env.example sin valor en .env.local:");
if (missing.length === 0) {
  console.log("  (ninguna faltante según lista de env.example)");
  process.exit(0);
}
for (const k of missing) console.log("  -", k);
process.exit(2);
