/**
 * Validaciones profundas opcionales: bytecode, ABIs, coherencia network slug, generated mtime.
 */
import fs from "node:fs";
import path from "node:path";
const ZERO = /^0x0{40}$/i;

export async function assertBytecodePresent(
  provider: { getCode: (address: string) => Promise<string> },
  address: string,
  label: string,
): Promise<void> {
  if (!address || ZERO.test(address)) {
    throw new Error(`${label}: dirección inválida`);
  }
  const code = await provider.getCode(address);
  if (!code || code === "0x") {
    throw new Error(`${label}: sin bytecode en ${address}`);
  }
}

export function collectBytecodeTargets(raw: Record<string, unknown>): { label: string; address: string }[] {
  const out: { label: string; address: string }[] = [];
  const contracts = raw.contracts as Record<string, string> | undefined;
  if (contracts && typeof contracts === "object") {
    for (const [k, v] of Object.entries(contracts)) {
      if (typeof v === "string" && /^0x[a-fA-F0-9]{40}$/.test(v)) {
        out.push({ label: `contracts.${k}`, address: v });
      }
    }
  }
  if (raw.flavor === "production-core-only") {
    return out;
  }
  const tokens = raw.tokens as Record<string, { address?: string }> | undefined;
  if (tokens && typeof tokens === "object") {
    for (const [k, t] of Object.entries(tokens)) {
      const a = t?.address;
      if (typeof a === "string" && /^0x[a-fA-F0-9]{40}$/.test(a)) {
        out.push({ label: `tokens.${k}`, address: a });
      }
    }
  }
  const pools = raw.pools as Record<string, { address?: string }> | undefined;
  if (pools && typeof pools === "object") {
    for (const [k, p] of Object.entries(pools)) {
      const a = p?.address;
      if (typeof a === "string" && /^0x[a-fA-F0-9]{40}$/.test(a)) {
        out.push({ label: `pools.${k}`, address: a });
      }
    }
  }
  return out;
}

export function validateNetworkSlug(jsonPath: string, raw: Record<string, unknown>): string | null {
  const base = path.basename(jsonPath).replace(/\.json$/i, "");
  const network = raw.network;
  if (typeof network !== "string") return `WARN: falta campo network en ${path.basename(jsonPath)}`;
  if (base === "localhost") {
    const ok = network === "hardhat" || network === "localhost" || network === "local";
    if (!ok) return `WARN: localhost.json tiene network="${network}" (esperado hardhat/localhost)`;
  }
  if (base === "reservexCdk") {
    const n = network.toLowerCase();
    if (!n.includes("cdk") && !n.includes("reservex") && network !== "unknown") {
      return `WARN: reservexCdk.json tiene network="${network}" (revisar slug)`;
    }
  }
  return null;
}

export function validateAbisFile(repoRoot: string): string | null {
  const p = path.join(repoRoot, "apps", "web", "src", "generated", "reservex-contract-abis.ts");
  if (!fs.existsSync(p)) return `WARN: falta ${path.relative(repoRoot, p)}`;
  const st = fs.statSync(p);
  if (st.size < 200) return `WARN: ABIs parecen vacíos (${p})`;
  const head = fs.readFileSync(p, "utf8").slice(0, 400);
  if (!head.includes("export")) return `WARN: reservex-contract-abis.ts sin exports evidentes`;
  return null;
}

export function validateGeneratedMtime(repoRoot: string, jsonPath: string): string | null {
  const base = path.basename(jsonPath).replace(/\.json$/i, "");
  const map: Record<string, string> = {
    localhost: "reservex-deployment-localhost.ts",
    reservexCdk: "reservex-deployment-cdk.ts",
  };
  const tsFile = map[base];
  if (!tsFile) return null;
  const tsPath = path.join(repoRoot, "apps", "web", "src", "generated", tsFile);
  if (!fs.existsSync(jsonPath) || !fs.existsSync(tsPath)) return null;
  const jt = fs.statSync(jsonPath).mtimeMs;
  const tt = fs.statSync(tsPath).mtimeMs;
  if (tt + 500 < jt) {
    return `WARN: ${tsFile} más viejo que ${path.basename(jsonPath)} — ejecutá deploy o npm run sync:web-deployments`;
  }
  return null;
}
