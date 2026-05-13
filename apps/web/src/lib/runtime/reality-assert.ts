import { getRuntimeEnvironment } from "@/config/app-environment";
import { collectEnvironmentPolicyViolations } from "@/lib/runtime/deployment-guard";
import { allowMockData } from "@/lib/data-source";
import fs from "node:fs";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";
import { validateDeploymentSnapshotFromJson } from "@/lib/deployment-guard";

export function assertRuntimeConfig(): void {
  const errs = collectEnvironmentPolicyViolations();
  if (errs.length) throw new Error(errs.join("\n"));
}

export function assertNoLocalhostInProduction(): void {
  const env = getRuntimeEnvironment();
  if (env === "local") return;
  const errs = collectEnvironmentPolicyViolations(env);
  if (errs.length) throw new Error(errs.join("\n"));
}

export function assertNoMockDataInProduction(): void {
  const env = getRuntimeEnvironment();
  if (env !== "local" && allowMockData()) {
    throw new Error("Mocks activados en entorno no-local: revisá APP_ENV / NEXT_PUBLIC_APP_ENV y NEXT_PUBLIC_RESERVEX_DATA_SOURCE.");
  }
  if (env !== "local" && process.env.NEXT_PUBLIC_RESERVEX_ALLOW_MOCK === "1") {
    throw new Error("NEXT_PUBLIC_RESERVEX_ALLOW_MOCK=1 no está permitido fuera de LOCAL DEV.");
  }
}

export function assertDeploymentMatchesChain(clientChainId: number | undefined, jsonChainId: unknown): void {
  if (clientChainId == null || jsonChainId == null) return;
  const j = Number(jsonChainId);
  if (!Number.isFinite(j) || j !== clientChainId) {
    throw new Error(`chainId RPC (${clientChainId}) no coincide con deployment JSON (${String(jsonChainId)}).`);
  }
}

/** Lectura y validación básica de JSON de deployment (servidor). */
export function readValidatedDeploymentJson(): Record<string, unknown> {
  const p = getServerDeploymentJsonPath();
  if (!fs.existsSync(p)) {
    throw new Error(`No existe deployment en ${p}`);
  }
  const raw = JSON.parse(fs.readFileSync(p, "utf8")) as Record<string, unknown>;
  const inv = validateDeploymentSnapshotFromJson(raw, p);
  if (inv) throw new Error(inv);
  return raw;
}
