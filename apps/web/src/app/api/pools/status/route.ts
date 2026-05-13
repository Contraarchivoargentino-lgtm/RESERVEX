import { NextResponse } from "next/server";
import { getRuntimeEnvironment } from "@/config/app-environment";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { rateLimitForRequest } from "@/lib/rate-limit";
import {
  deploymentValidationContext,
  getServerDeploymentResolutionSummary,
  loadDeploymentJsonObject,
} from "@/lib/server-deployment-load";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "pools-status", 120))) {
    return NextResponse.json({ ok: false, errors: ["rate_limit"] }, { status: 429 });
  }
  const timestamp = new Date().toISOString();
  const environment = getRuntimeEnvironment();
  const summary = getServerDeploymentResolutionSummary();
  const errors: string[] = [];

  try {
    const { raw, source } = await loadDeploymentJsonObject();
    const ctx = deploymentValidationContext(source);
    const inv = validateDeploymentSnapshotFromJson(raw, ctx);
    if (inv) errors.push(inv);
    const rec = raw as Record<string, unknown>;
    const pools = typeof rec.pools === "object" && rec.pools ? (rec.pools as Record<string, unknown>) : {};
    const poolIds = Object.keys(pools);
    const ok = errors.length === 0 && poolIds.length > 0;
    if (poolIds.length === 0) errors.push("no_pools_in_deployment");
    return NextResponse.json(
      {
        ok,
        environment,
        source: "deployment_json",
        timestamp,
        warnings: [],
        errors,
        data: { path: summary, diskPath: source.kind === "file" ? source.label : getServerDeploymentJsonPath(), poolCount: poolIds.length, poolIds },
      },
      { status: ok ? 200 : 422 },
    );
  } catch (e) {
    errors.push(e instanceof Error ? e.message : "read_failed");
    return NextResponse.json(
      {
        ok: false,
        environment,
        source: "deployment_json",
        timestamp,
        warnings: [],
        errors,
        data: { path: summary, diskPath: getServerDeploymentJsonPath() },
      },
      { status: 404 },
    );
  }
}
