import type { ReserveXDeploymentSnapshot } from "@/lib/active-deployment";
import { assertDeploymentSnapshotFromJson } from "@/lib/deployment-guard";
import { deploymentValidationContext, loadDeploymentJsonObject } from "@/lib/server-deployment-load";

/**
 * Lee deployment (JSON env, URL HTTPS o archivo bajo `deployments/`).
 * En Vercel: preferí `RESERVEX_DEPLOYMENT_URL` apuntando a un JSON público o privado con token en URL solo si es seguro.
 */
export async function readServerDeploymentSnapshot(): Promise<ReserveXDeploymentSnapshot> {
  const { raw, source } = await loadDeploymentJsonObject();
  const ctx = deploymentValidationContext(source);
  assertDeploymentSnapshotFromJson(raw, ctx);
  return raw as ReserveXDeploymentSnapshot;
}
