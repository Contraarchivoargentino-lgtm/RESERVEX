import { NextResponse } from "next/server";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";
import { collectEnvironmentPolicyViolations } from "@/lib/runtime/deployment-guard";
import { getRuntimeEnvironment } from "@/config/app-environment";
import {
  deploymentValidationContext,
  getServerDeploymentResolutionSummary,
  loadDeploymentJsonObject,
} from "@/lib/server-deployment-load";

export async function GET() {
  const env = getRuntimeEnvironment();
  const policy = collectEnvironmentPolicyViolations(env);
  const summary = getServerDeploymentResolutionSummary();
  if (policy.length > 0 && env !== "local") {
    return NextResponse.json({ ok: false, errors: policy, path: summary }, { status: 503 });
  }

  try {
    const { raw, source } = await loadDeploymentJsonObject();
    const ctx = deploymentValidationContext(source);
    const invalid = validateDeploymentSnapshotFromJson(raw, ctx);
    if (invalid) {
      return NextResponse.json({ error: "invalid_deployment", message: invalid, path: summary }, { status: 422 });
    }
    const rec = raw as Record<string, unknown>;
    return NextResponse.json({
      path: summary,
      chainId: rec.chainId,
      network: rec.network,
      contracts: rec.contracts,
      tokens: rec.tokens ?? {},
      pools: rec.pools ?? {},
    });
  } catch (e) {
    const diskPath = getServerDeploymentJsonPath();
    return NextResponse.json(
      {
        error: "deployment_not_found",
        path: summary,
        diskFallbackPath: diskPath,
        message: e instanceof Error ? e.message : "unknown",
      },
      { status: 404 },
    );
  }
}
