import fs from "node:fs";
import { NextResponse } from "next/server";
import { getRuntimeEnvironment } from "@/config/app-environment";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { rateLimitForRequest } from "@/lib/rate-limit";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "pools-status", 120))) {
    return NextResponse.json({ ok: false, errors: ["rate_limit"] }, { status: 429 });
  }
  const timestamp = new Date().toISOString();
  const environment = getRuntimeEnvironment();
  const path = getServerDeploymentJsonPath();
  const errors: string[] = [];
  if (!fs.existsSync(path)) {
    return NextResponse.json(
      { ok: false, environment, source: "deployment_json", timestamp, warnings: [], errors: ["deployment_missing"], data: { path } },
      { status: 404 },
    );
  }
  try {
    const raw = JSON.parse(fs.readFileSync(path, "utf8")) as Record<string, unknown>;
    const inv = validateDeploymentSnapshotFromJson(raw, path);
    if (inv) errors.push(inv);
    const pools = typeof raw.pools === "object" && raw.pools ? (raw.pools as Record<string, unknown>) : {};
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
        data: { path, poolCount: poolIds.length, poolIds },
      },
      { status: ok ? 200 : 422 },
    );
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        environment,
        source: "deployment_json",
        timestamp,
        warnings: [],
        errors: [e instanceof Error ? e.message : "read_failed"],
        data: { path },
      },
      { status: 500 },
    );
  }
}
