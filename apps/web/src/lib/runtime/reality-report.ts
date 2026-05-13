import { isAddress } from "viem";
import { getRuntimeEnvironment, runtimeDisclosureEs, runtimeLabelEs } from "@/config/app-environment";
import { collectEnvironmentPolicyViolations } from "@/lib/runtime/deployment-guard";
import { getExpectedServerRpcUrl, getExpectedServerChainId, sanitizeRpcUrlForDisplay } from "@/config/chains";
import { allowMockData, isOnchainDataMode } from "@/lib/data-source";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { getServerPublicClient, serverContractAddresses } from "@/lib/server-chain";
import {
  deploymentValidationContext,
  getServerDeploymentResolutionSummary,
  loadDeploymentJsonObject,
} from "@/lib/server-deployment-load";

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

  const depSummary = getServerDeploymentResolutionSummary();
  let deploymentChainId: number | undefined;
  let deploymentNetwork: string | undefined;
  let contractKeys = 0;
  let poolKeys = 0;
  let tokenKeys = 0;

  try {
    const { raw, source } = await loadDeploymentJsonObject();
    const ctx = deploymentValidationContext(source);
    const inv = validateDeploymentSnapshotFromJson(raw, ctx);
    if (inv) errors.push(inv);
    const rec = raw as Record<string, unknown>;
    deploymentChainId = rec.chainId != null ? Number(rec.chainId) : undefined;
    deploymentNetwork = typeof rec.network === "string" ? rec.network : undefined;
    contractKeys = typeof rec.contracts === "object" && rec.contracts ? Object.keys(rec.contracts as object).length : 0;
    poolKeys = typeof rec.pools === "object" && rec.pools ? Object.keys(rec.pools as object).length : 0;
    tokenKeys = typeof rec.tokens === "object" && rec.tokens ? Object.keys(rec.tokens as object).length : 0;
  } catch (e) {
    errors.push(`deployment_read_error: ${e instanceof Error ? e.message : "unknown"}`);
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
      deploymentPath: depSummary,
      deploymentBasename: depSummary.split("/").pop() ?? depSummary,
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
