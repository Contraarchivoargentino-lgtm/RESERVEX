import fs from "node:fs";
import { NextResponse } from "next/server";
import { MOCK_TOKENS } from "@/lib/mock-data";
import { allowMockData } from "@/lib/data-source";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";

export async function GET() {
  const categories = ["stablecoin", "bluechip", "fiat_token_future", "ecosystem", "experimental", "blocked"] as const;

  const deploymentPath = getServerDeploymentJsonPath();
  let deployed: Record<string, { address?: string; decimals?: number; symbol?: string }> = {};
  let chainIdFromDeploy = "";
  let deployError: string | null = null;
  try {
    if (fs.existsSync(deploymentPath)) {
      const raw = JSON.parse(fs.readFileSync(deploymentPath, "utf8")) as Record<string, unknown>;
      deployError = validateDeploymentSnapshotFromJson(raw, deploymentPath);
      if (!deployError) {
        const t = raw.tokens as Record<string, { address?: string; decimals?: number; symbol?: string }> | undefined;
        deployed = t ?? {};
        if (raw.chainId != null) chainIdFromDeploy = String(raw.chainId);
      }
    } else {
      deployError = "archivo no encontrado";
    }
  } catch {
    deployError = "JSON ilegible";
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
      deploymentPath,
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
        deploymentPath,
        hint: "Corré deploy + make sync-web-deployments o ajustá RESERVEX_DEPLOYMENT_PROFILE.",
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
    deploymentPath,
    categories,
    tokens,
    dataScope: "Token addresses read from deployments/*.json (not a generic token list).",
  });
}
