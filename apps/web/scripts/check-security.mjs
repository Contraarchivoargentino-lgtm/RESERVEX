#!/usr/bin/env node
/**
 * Búsqueda heurística de patrones sensibles en apps/web/src (no sustituye git-secrets).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(webRoot, "src");

const BAD = [
  /PRIVATE_KEY\s*=\s*0x[a-fA-F0-9]{20,}/,
  /mnemonic\s*=\s*["'][a-z ]+["']/i,
  /sk_live_[a-zA-Z0-9]+/,
];

function walk(dir, acc) {
  for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, n.name);
    if (n.isDirectory()) walk(p, acc);
    else if (/\.(ts|tsx|js|mjs)$/.test(n.name)) acc.push(p);
  }
}

const files = [];
walk(src, files);
let hits = 0;
for (const f of files) {
  const t = fs.readFileSync(f, "utf8");
  for (const re of BAD) {
    if (re.test(t)) {
      console.error("[check:security] posible secreto:", f);
      hits++;
    }
  }
}

if (hits) {
  console.error("[check:security] FAIL — revisar archivos listados (pueden ser falsos positivos).");
  process.exit(1);
}
console.log("[check:security] OK — sin patrones obvios en apps/web/src");
