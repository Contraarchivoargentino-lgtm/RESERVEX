#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const r = spawnSync(process.execPath, [path.join(webRoot, "scripts", "check-reality.mjs")], {
  stdio: "inherit",
  env: { ...process.env, APP_ENV: "production", NEXT_PUBLIC_APP_ENV: "production" },
});
process.exit(r.status ?? 1);
