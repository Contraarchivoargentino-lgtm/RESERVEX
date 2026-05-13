#!/usr/bin/env node
/**
 * Intenta GET http://127.0.0.1:3010/api/chain/status (requiere dev server).
 */
const url = process.env.RESERVEX_CHECK_CHAIN_URL || "http://127.0.0.1:3010/api/chain/status";

async function main() {
  try {
    const r = await fetch(url);
    const j = await r.json();
    if (!j.ok) {
      console.error("[check:chain] FAIL:", j);
      process.exit(1);
    }
    console.log("[check:chain] OK", j.data);
  } catch (e) {
    console.error("[check:chain] FAIL (¿servidor arriba en :3010?):", e instanceof Error ? e.message : e);
    process.exit(1);
  }
}

void main();
