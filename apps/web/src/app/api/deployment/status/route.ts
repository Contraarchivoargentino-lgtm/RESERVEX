import { NextResponse } from "next/server";
import { getRuntimeEnvironment } from "@/config/app-environment";
import { collectEnvironmentPolicyViolations } from "@/lib/runtime/deployment-guard";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { rateLimitForRequest } from "@/lib/rate-limit";
import {
  deploymentValidationContext,
  getServerDeploymentResolutionSummary,
  loadDeploymentJsonObject,
} from "@/lib/server-deployment-load";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "deployment-status", 120))) {
    return NextResponse.json({ ok: false, errors: ["rate_limit"] }, { status: 429 });
  }
  const timestamp = new Date().toISOString();
  const environment = getRuntimeEnvironment();
  const policyErrors = collectEnvironmentPolicyViolations(environment);
  const summary = getServerDeploymentResolutionSummary();
  const errors = [...policyErrors];

  try {
    const { raw, source } = await loadDeploymentJsonObject();
    const ctx = deploymentValidationContext(source);
    const inv = validateDeploymentSnapshotFromJson(raw, ctx);
    if (inv) errors.push(inv);
    const rec = raw as Record<string, unknown>;
    const ok = errors.length === 0;
    const src =
      source.kind === "file" ? "filesystem" : source.kind === "url" ? "deployment_url" : "deployment_json_env";
    return NextResponse.json(
      {
        ok,
        environment,
        source: src,
        timestamp,
        warnings: [],
        errors,
        data: {
          path: summary,
          loadKind: source.kind,
          diskPath: source.kind === "file" ? source.label : getServerDeploymentJsonPath(),
          chainId: rec.chainId,
          network: rec.network,
          contractCount: typeof rec.contracts === "object" && rec.contracts ? Object.keys(rec.contracts as object).length : 0,
          poolCount: typeof rec.pools === "object" && rec.pools ? Object.keys(rec.pools as object).length : 0,
          tokenCount: typeof rec.tokens === "object" && rec.tokens ? Object.keys(rec.tokens as object).length : 0,
        },
      },
      { status: ok ? 200 : 422 },
    );
  } catch (e) {
    errors.push(e instanceof Error ? e.message : "read_failed");
    return NextResponse.json(
      {
        ok: false,
        environment,
        source: "deployment_load",
        timestamp,
        warnings: [],
        errors,
        data: { path: summary, diskPath: getServerDeploymentJsonPath() },
      },
      { status: 404 },
    );
  }
}
