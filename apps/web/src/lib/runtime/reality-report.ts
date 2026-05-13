import fs from "node:fs";
import { isAddress } from "viem";
import { getRuntimeEnvironment, runtimeDisclosureEs, runtimeLabelEs } from "@/config/app-environment";
import { collectEnvironmentPolicyViolations } from "@/lib/runtime/deployment-guard";
import { getExpectedServerRpcUrl, getExpectedServerChainId, sanitizeRpcUrlForDisplay } from "@/config/chains";
import { allowMockData, isOnchainDataMode } from "@/lib/data-source";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { getServerPublicClient, serverContractAddresses } from "@/lib/server-chain";

export type RealityReport = {
  ok: boolean;
  environment: ReturnType<typeof getRuntimeEnvironment>;
  environmentLabel: string;
  disclosure: string;
  source: "reservex-runtime-report";
  timestamp: string;
  warnings: string[];
  errors: string[];
  data: {
    deploymentPath: string;
    deploymentBasename: string;
    rpcUrlSanitized: string | null;
    chainIdExpectedFromEnv: number;
    mockAllowed: boolean;
    onchainMode: boolean;
    rpcChainId?: number;
    blockNumber?: string;
    deploymentChainId?: number;
    deploymentNetwork?: string;
    contractKeys?: number;
    poolKeys?: number;
    tokenKeys?: number;
    routerConfigured?: boolean;
    routerHasBytecode?: boolean;
  };
};

export async function buildRealityReport(): Promise<RealityReport> {
  const timestamp = new Date().toISOString();
  const env = getRuntimeEnvironment();
  const warnings: string[] = [];
  const errors: string[] = [];

  errors.push(...collectEnvironmentPolicyViolations(env));

  const depPath = getServerDeploymentJsonPath();
  let deploymentChainId: number | undefined;
  let deploymentNetwork: string | undefined;
  let contractKeys = 0;
  let poolKeys = 0;
  let tokenKeys = 0;

  if (fs.existsSync(depPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(depPath, "utf8")) as Record<string, unknown>;
      const inv = validateDeploymentSnapshotFromJson(raw, depPath);
      if (inv) errors.push(inv);
      deploymentChainId = raw.chainId != null ? Number(raw.chainId) : undefined;
      deploymentNetwork = typeof raw.network === "string" ? raw.network : undefined;
      contractKeys = typeof raw.contracts === "object" && raw.contracts ? Object.keys(raw.contracts as object).length : 0;
      poolKeys = typeof raw.pools === "object" && raw.pools ? Object.keys(raw.pools as object).length : 0;
      tokenKeys = typeof raw.tokens === "object" && raw.tokens ? Object.keys(raw.tokens as object).length : 0;
    } catch (e) {
      errors.push(`deployment_read_error: ${e instanceof Error ? e.message : "unknown"}`);
    }
  } else {
    errors.push(`deployment_missing: ${depPath}`);
  }

  const client = getServerPublicClient();
  let rpcChainId: number | undefined;
  let blockNumber: string | undefined;
  let routerHasBytecode: boolean | undefined;

  const addrs = serverContractAddresses();
  const routerConfigured = Boolean(addrs.router && isAddress(addrs.router));

  if (!client) {
    errors.push("rpc_unconfigured");
  } else {
    try {
      const block = await client.getBlockNumber();
      blockNumber = block.toString();
      rpcChainId = client.chain.id;
      if (deploymentChainId != null && rpcChainId !== deploymentChainId) {
        warnings.push(`chainId RPC (${rpcChainId}) ≠ deployment (${deploymentChainId})`);
      }
    } catch (e) {
      errors.push(`rpc_error: ${e instanceof Error ? e.message : "unknown"}`);
    }

    if (client && addrs.router && isAddress(addrs.router)) {
      try {
        const code = await client.getBytecode({ address: addrs.router });
        routerHasBytecode = Boolean(code && code !== "0x");
        if (!routerHasBytecode) errors.push("router_sin_bytecode_en_rpc");
      } catch (e) {
        warnings.push(`router_bytecode: ${e instanceof Error ? e.message : "fail"}`);
      }
    } else if (env !== "local") {
      warnings.push("NEXT_PUBLIC_RESERVEX_ROUTER no configurado: no se verificó bytecode on-chain.");
    }
  }

  const ok = errors.length === 0;

  return {
    ok,
    environment: env,
    environmentLabel: runtimeLabelEs(env),
    disclosure: runtimeDisclosureEs(env),
    source: "reservex-runtime-report",
    timestamp,
    warnings,
    errors,
    data: {
      deploymentPath: depPath,
      deploymentBasename: depPath.split("/").pop() ?? depPath,
      rpcUrlSanitized: sanitizeRpcUrlForDisplay(getExpectedServerRpcUrl()),
      chainIdExpectedFromEnv: getExpectedServerChainId(),
      mockAllowed: allowMockData(),
      onchainMode: isOnchainDataMode(),
      rpcChainId,
      blockNumber,
      deploymentChainId,
      deploymentNetwork,
      contractKeys,
      poolKeys,
      tokenKeys,
      routerConfigured,
      routerHasBytecode,
    },
  };
}
