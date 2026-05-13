import fs from "node:fs";
import path from "node:path";

export type AtomicWriteJsonOptions = {
  /** Si existe el destino, copia a `.bak.<timestamp>` antes de sobrescribir (default: true). */
  backup?: boolean;
};

/**
 * Escribe JSON de forma atómica (tmp + rename) para evitar archivos truncados si el proceso corta.
 */
export function writeJsonAtomic(filePath: string, data: unknown, opts?: AtomicWriteJsonOptions): void {
  const backup = opts?.backup !== false;
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const payload = `${JSON.stringify(data, null, 2)}\n`;
  const tmp = path.join(dir, `.tmp-write-${process.pid}-${Date.now()}.json`);
  fs.writeFileSync(tmp, payload, "utf8");
  try {
    if (backup && fs.existsSync(filePath)) {
      const bak = `${filePath}.bak.${Date.now()}`;
      fs.copyFileSync(filePath, bak);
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
