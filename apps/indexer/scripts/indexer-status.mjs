import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexerRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(indexerRoot, "..", "..");
const outDir = process.env.RESERVEX_INDEXER_OUT ?? path.join(indexerRoot, "data");
const stateFile = path.join(outDir, "indexed-state.json");

function deploymentPathHint() {
  const custom = process.env.RESERVEX_DEPLOYMENT_PATH?.trim();
  if (custom) {
    return path.isAbsolute(custom) ? custom : path.join(repoRoot, custom);
  }
  const profile = (process.env.RESERVEX_DEPLOYMENT_PROFILE ?? "localhost").trim().toLowerCase();
  const file =
    profile === "cdk" || profile === "reservexcdk" || profile === "reservex-cdk"
      ? "reservexCdk.json"
      : "localhost.json";
  return path.join(repoRoot, "deployments", file);
}

const rpc =
  process.env.INDEXER_RPC_URL ??
  process.env.RESERVEX_RPC_URL ??
  process.env.RESERVEX_CDK_L2_RPC_URL ??
  process.env.LOCAL_RPC_URL ??
  "(no set; indexer default http://127.0.0.1:8545)";

console.log("ReserveX indexer — estado");
console.log("  deployment JSON:", deploymentPathHint());
console.log("  RPC (env):", rpc);
console.log("  snapshot file:", stateFile);

if (!fs.existsSync(stateFile)) {
  console.log("  estado: sin snapshot en disco (corré index:local o indexer:start:* primero, o definí RESERVEX_INDEXER_OUT)");
  process.exit(0);
}

try {
  const j = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  console.log("  chainId:", j.chainId ?? "(?)");
  console.log("  indexedAt:", j.indexedAt ?? "(?)");
  console.log("  latestBlock:", j.latestBlock ?? "(?)");
  console.log("  confirmedSafeBlock:", j.confirmedSafeBlock ?? "(?)");
  const nPools = j.pools?.length ?? Object.keys(j.poolRegistry ?? {}).length ?? 0;
  console.log("  pools (aprox):", nPools);
} catch (e) {
  console.error("  error leyendo JSON:", e instanceof Error ? e.message : e);
  process.exit(1);
}
