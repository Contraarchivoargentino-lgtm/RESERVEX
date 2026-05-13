/**
 * Valida deployments/*.json contra esquema, RPC chainId, bytecode opcional, ABIs y sync generated.
 * Uso: npx hardhat run scripts/validate-deployment.ts
 *
 * Env:
 *   RESERVEX_RPC_URL | RESERVEX_CDK_L2_RPC_URL | INDEXER_RPC_URL
 *   RESERVEX_DEPLOYMENT_PROFILE (localhost|cdk) o RESERVEX_DEPLOYMENT_PATH
 *   RESERVEX_VALIDATE_ALL=1 — valida localhost.json y reservexCdk.json (RPC por perfil si existen)
 *   RESERVEX_SKIP_BYTECODE=1 — no consulta getCode (solo esquema + chainId + archivos)
 */
import fs from "node:fs";
import path from "node:path";
import { ethers } from "hardhat";
import { validateDeploymentJsonForSync } from "./lib/validate-deployment-json";
import {
  assertBytecodePresent,
  collectBytecodeTargets,
  validateAbisFile,
  validateGeneratedMtime,
  validateNetworkSlug,
} from "./lib/validate-deployment-deep";

function repoRoot() {
  return path.resolve(__dirname, "..", "..");
}

function deploymentJsonPathFromProfile(profile: string): string {
  const root = repoRoot();
  const custom = process.env.RESERVEX_DEPLOYMENT_PATH?.trim();
  if (custom) {
    return custom.startsWith("/") ? custom : path.join(root, custom);
  }
  const p = profile.trim().toLowerCase();
  const file =
    p === "cdk" || p === "reservexcdk" || p === "reservex-cdk" ? "reservexCdk.json" : "localhost.json";
  return path.join(root, "deployments", file);
}

async function fetchRpcChainId(rpcUrl: string): Promise<number> {
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const net = await provider.getNetwork();
  return Number(net.chainId);
}

function pickRpcForJson(jsonPath: string): string {
  const base = path.basename(jsonPath);
  const local =
    process.env.RESERVEX_RPC_URL?.trim() ||
    process.env.INDEXER_RPC_URL?.trim() ||
    "http://127.0.0.1:8545";
  const cdk = process.env.RESERVEX_CDK_L2_RPC_URL?.trim() || "";
  if (base === "reservexCdk.json") {
    return cdk || process.env.RESERVEX_RPC_URL?.trim() || process.env.INDEXER_RPC_URL?.trim() || "";
  }
  return local;
}

async function validateOne(jsonPath: string, rpcOverride?: string): Promise<void> {
  if (!fs.existsSync(jsonPath)) {
    console.error("No existe:", jsonPath);
    process.exit(1);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  } catch {
    console.error("JSON ilegible:", jsonPath);
    process.exit(1);
  }
  const v = validateDeploymentJsonForSync(jsonPath, raw);
  if (!v.ok) {
    console.error(v.message);
    process.exit(1);
  }
  const data = raw as Record<string, unknown>;
  console.log("OK esquema:", jsonPath);

  const slugWarn = validateNetworkSlug(jsonPath, data);
  if (slugWarn) console.warn("AVISO:", slugWarn);

  const root = repoRoot();
  const abisWarn = validateAbisFile(root);
  if (abisWarn) console.warn("AVISO:", abisWarn);
  else console.log("OK ABIs generados (archivo presente y no vacío)");

  const mtimeWarn = validateGeneratedMtime(root, jsonPath);
  if (mtimeWarn) console.warn("AVISO:", mtimeWarn);
  else console.log("OK mtime generated vs JSON");

  const rpc = (rpcOverride ?? pickRpcForJson(jsonPath)).trim();
  const chainIdField = data.chainId as number | undefined;
  let rpcUsable = false;

  if (rpc && chainIdField != null) {
    try {
      const id = await fetchRpcChainId(rpc);
      if (id !== Number(chainIdField)) {
        console.error(`FAIL: deployment chainId ${chainIdField} != RPC chainId ${id} (${rpc})`);
        process.exit(1);
      }
      console.log(`OK RPC chainId=${id} coincide con deployment (${rpc})`);
      rpcUsable = true;
    } catch (e) {
      console.warn("AVISO: no se pudo validar RPC:", e instanceof Error ? e.message : e);
      rpcUsable = false;
    }
  } else {
    if (!rpc && path.basename(jsonPath) === "reservexCdk.json") {
      console.warn("AVISO: sin RESERVEX_CDK_L2_RPC_URL / RESERVEX_RPC_URL — omitida validación chainId/bytecode remota");
    } else if (!rpc) {
      console.log("Sin RPC en env: omitida validación on-chain de chainId");
    }
    rpcUsable = false;
  }

  const skipBytecode = process.env.RESERVEX_SKIP_BYTECODE === "1";

  if (rpc && !skipBytecode && rpcUsable) {
    try {
      const provider = new ethers.JsonRpcProvider(rpc);
      const targets = collectBytecodeTargets(data);
      for (const { label, address } of targets) {
        await assertBytecodePresent(provider, address, label);
      }
      console.log(`OK bytecode: ${targets.length} direcciones con código en ${rpc}`);
    } catch (e) {
      console.error("FAIL bytecode:", e instanceof Error ? e.message : e);
      process.exit(1);
    }
  } else if (rpc && !skipBytecode && !rpcUsable) {
    console.log("RPC no utilizable: omitida validación bytecode");
  } else if (!skipBytecode && !rpc) {
    console.log("Sin RPC: omitida validación bytecode");
  } else {
    console.log("Saltando bytecode (RESERVEX_SKIP_BYTECODE=1)");
  }
}

async function main() {
  const validateAll = process.env.RESERVEX_VALIDATE_ALL === "1";
  if (validateAll) {
    const root = repoRoot();
    const paths = [path.join(root, "deployments", "localhost.json"), path.join(root, "deployments", "reservexCdk.json")];
    for (const p of paths) {
      if (!fs.existsSync(p)) {
        console.warn("AVISO: omitido (no existe):", p);
        continue;
      }
      const rpc =
        path.basename(p) === "reservexCdk.json"
          ? process.env.RESERVEX_CDK_L2_RPC_URL?.trim() || ""
          : process.env.RESERVEX_RPC_URL?.trim() || "http://127.0.0.1:8545";
      console.log("\n---", path.basename(p), "---\n");
      if (path.basename(p) === "reservexCdk.json" && !rpc) {
        console.warn("AVISO: reservexCdk sin RPC — solo esquema/archivos locales");
        await validateOne(p, "");
      } else {
        await validateOne(p, rpc || undefined);
      }
    }
    console.log("\nOK RESERVEX_VALIDATE_ALL completado.\n");
    return;
  }

  const jsonPath = deploymentJsonPathFromProfile(process.env.RESERVEX_DEPLOYMENT_PROFILE ?? "localhost");
  await validateOne(jsonPath);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
