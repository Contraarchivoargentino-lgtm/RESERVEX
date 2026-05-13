import fs from "node:fs";
import { NextResponse } from "next/server";
import { getRuntimeEnvironment } from "@/config/app-environment";
import { collectEnvironmentPolicyViolations } from "@/lib/runtime/deployment-guard";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { rateLimitForRequest } from "@/lib/rate-limit";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "deployment-status", 120))) {
    return NextResponse.json({ ok: false, errors: ["rate_limit"] }, { status: 429 });
  }
  const timestamp = new Date().toISOString();
  const environment = getRuntimeEnvironment();
  const policyErrors = collectEnvironmentPolicyViolations(environment);
  const path = getServerDeploymentJsonPath();
  const errors = [...policyErrors];

  if (!fs.existsSync(path)) {
    errors.push("deployment_missing");
    return NextResponse.json(
      { ok: false, environment, source: "filesystem", timestamp, warnings: [], errors, data: { path } },
      { status: 404 },
    );
  }

  try {
    const raw = JSON.parse(fs.readFileSync(path, "utf8")) as Record<string, unknown>;
    const inv = validateDeploymentSnapshotFromJson(raw, path);
    if (inv) errors.push(inv);
    const ok = errors.length === 0;
    return NextResponse.json(
      {
        ok,
        environment,
        source: "filesystem",
        timestamp,
        warnings: [],
        errors,
        data: {
          path,
          chainId: raw.chainId,
          network: raw.network,
          contractCount: typeof raw.contracts === "object" && raw.contracts ? Object.keys(raw.contracts as object).length : 0,
          poolCount: typeof raw.pools === "object" && raw.pools ? Object.keys(raw.pools as object).length : 0,
          tokenCount: typeof raw.tokens === "object" && raw.tokens ? Object.keys(raw.tokens as object).length : 0,
        },
      },
      { status: ok ? 200 : 422 },
    );
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        environment,
        source: "filesystem",
        timestamp,
        warnings: [],
        errors: [...errors, e instanceof Error ? e.message : "read_failed"],
        data: { path },
      },
      { status: 500 },
    );
  }
}
