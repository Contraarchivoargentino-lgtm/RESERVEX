import { NextResponse } from "next/server";
import { MOCK_TOKENS } from "@/lib/mock-data";
import { allowMockData } from "@/lib/data-source";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import {
  deploymentValidationContext,
  getServerDeploymentResolutionSummary,
  loadDeploymentJsonObject,
} from "@/lib/server-deployment-load";

export async function GET() {
  const categories = ["stablecoin", "bluechip", "fiat_token_future", "ecosystem", "experimental", "blocked"] as const;

  const deploymentSummary = getServerDeploymentResolutionSummary();
  let deployed: Record<string, { address?: string; decimals?: number; symbol?: string }> = {};
  let chainIdFromDeploy = "";
  let deployError: string | null = null;
  try {
    const { raw, source } = await loadDeploymentJsonObject();
    const ctx = deploymentValidationContext(source);
    deployError = validateDeploymentSnapshotFromJson(raw, ctx);
    if (!deployError) {
      const rec = raw as Record<string, unknown>;
      const t = rec.tokens as Record<string, { address?: string; decimals?: number; symbol?: string }> | undefined;
      deployed = t ?? {};
      if (rec.chainId != null) chainIdFromDeploy = String(rec.chainId);
    }
  } catch (e) {
    deployError = e instanceof Error ? e.message : "JSON ilegible";
  }

  if (allowMockData()) {
    const tokens = MOCK_TOKENS.map((t) => {
      const d = deployed[t.symbol];
      return {
        symbol: t.symbol,
        name: t.name,
        decimals: d?.decimals ?? t.decimals,
        address: d?.address ?? t.address,
        category: t.category === "fiat_token" ? "fiat_token_future" : t.category,
      };
    });

    return NextResponse.json({
      source: "mock",
      chainId: chainIdFromDeploy || "31337",
      deploymentPath: deploymentSummary,
      deployWarning: deployError,
      categories,
      tokens,
    });
  }

  if (deployError) {
    return NextResponse.json(
      {
        source: "onchain",
        error: "deployment_unavailable",
        message: deployError,
        deploymentPath: deploymentSummary,
        hint: "En Vercel: RESERVEX_DEPLOYMENT_URL o RESERVEX_DEPLOYMENT_JSON. En local: deploy + sync o RESERVEX_DEPLOYMENT_PROFILE.",
      },
      { status: 503 },
    );
  }

  const tokens = Object.entries(deployed).map(([symbol, meta]) => ({
    symbol,
    name: symbol,
    decimals: meta.decimals ?? 18,
    address: meta.address,
    category: "stablecoin" as const,
  }));

  return NextResponse.json({
    source: "onchain",
    chainId: chainIdFromDeploy || undefined,
    deploymentPath: deploymentSummary,
    categories,
    tokens,
    dataScope: "Token addresses read from deployment (archivo, URL o env).",
  });
}
