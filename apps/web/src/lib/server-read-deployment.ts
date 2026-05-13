import fs from "node:fs";
import type { ReserveXDeploymentSnapshot } from "@/lib/active-deployment";
import { assertDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";

/**
 * Lee `deployments/*.json` según RESERVEX_DEPLOYMENT_PATH / PROFILE.
 * No hay fallback silencioso: sin archivo o JSON inválido → lanza Error accionable.
 */
export function readServerDeploymentSnapshot(): ReserveXDeploymentSnapshot {
  const p = getServerDeploymentJsonPath();
  if (!fs.existsSync(p)) {
    throw new Error(
      `No hay deployment en ${p}. Corré \`make contracts-deploy-local\` o \`make contracts-deploy && make sync-web-deployments\`, o definí RESERVEX_DEPLOYMENT_PATH / RESERVEX_DEPLOYMENT_PROFILE.`,
    );
  }
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    throw new Error(`Deployment JSON ilegible en ${p}. Verificá el archivo o regenerá con sync-web-deployments.`);
  }
  assertDeploymentSnapshotFromJson(raw, p);
  return raw as ReserveXDeploymentSnapshot;
}
