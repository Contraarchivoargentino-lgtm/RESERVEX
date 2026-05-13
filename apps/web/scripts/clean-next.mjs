#!/usr/bin/env node
/**
 * Borra `.next` local y el distDir temporal de `RESERVEX_NEXT_DIST_TMP` (misma ruta que next.config.mjs).
 * Evita errores tipo: Cannot find module './1682.js'
 */
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { fileURLToPath } from "url";

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextDir = path.join(webRoot, ".next");
const tag = crypto.createHash("sha1").update(webRoot).digest("hex").slice(0, 14);
const tmpDist = path.join(os.tmpdir(), "reservex-next", tag);

for (const dir of [nextDir, tmpDist]) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
    console.log("ok:", dir);
  } catch (e) {
    const err = /** @type {NodeJS.ErrnoException} */ (e);
    if (err.code !== "ENOENT") throw err;
  }
}
