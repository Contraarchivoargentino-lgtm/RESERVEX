import fs from "node:fs";
import { NextResponse } from "next/server";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";
import { collectEnvironmentPolicyViolations } from "@/lib/runtime/deployment-guard";
import { getRuntimeEnvironment } from "@/config/app-environment";

export async function GET() {
  const env = getRuntimeEnvironment();
  const policy = collectEnvironmentPolicyViolations(env);
  if (policy.length > 0 && env !== "local") {
    return NextResponse.json({ ok: false, errors: policy, path: getServerDeploymentJsonPath() }, { status: 503 });
  }

  const p = getServerDeploymentJsonPath();
  if (!fs.existsSync(p)) {
    return NextResponse.json({ error: "deployment_not_found", path: p }, { status: 404 });
  }
  try {
    const raw = JSON.parse(fs.readFileSync(p, "utf8")) as Record<string, unknown>;
    const invalid = validateDeploymentSnapshotFromJson(raw, p);
    if (invalid) {
      return NextResponse.json({ error: "invalid_deployment", message: invalid, path: p }, { status: 422 });
    }
    return NextResponse.json({
      path: p,
      chainId: raw.chainId,
      network: raw.network,
      contracts: raw.contracts,
      tokens: raw.tokens ?? {},
      pools: raw.pools ?? {},
    });
  } catch (e) {
    return NextResponse.json(
      { error: "invalid_deployment_json", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 },
    );
  }
}
