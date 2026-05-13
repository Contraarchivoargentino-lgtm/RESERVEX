import fs from "node:fs";
import path from "node:path";

export type AtomicWriteJsonOptions = {
  backup?: boolean;
};

export function writeJsonAtomic(filePath: string, data: unknown, opts?: AtomicWriteJsonOptions): void {
  const backup = opts?.backup !== false;
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const payload = `${JSON.stringify(data, null, 2)}\n`;
  const tmp = path.join(dir, `.tmp-indexer-${process.pid}-${Date.now()}.json`);
  fs.writeFileSync(tmp, payload, "utf8");
  try {
    if (backup && fs.existsSync(filePath)) {
      fs.copyFileSync(filePath, `${filePath}.bak.${Date.now()}`);
    }
    fs.renameSync(tmp, filePath);
  } finally {
    if (fs.existsSync(tmp)) {
      try {
        fs.unlinkSync(tmp);
      } catch {
        /* ignore */
      }
    }
  }
}

export async function withRetries<T>(fn: () => Promise<T>, attempts = 3, delayMs = 250): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (i === attempts - 1) break;
      await new Promise((r) => setTimeout(r, delayMs * (i + 1)));
    }
  }
  throw last instanceof Error ? last : new Error(String(last));
}
