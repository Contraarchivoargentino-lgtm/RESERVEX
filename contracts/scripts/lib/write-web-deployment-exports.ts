import fs from "node:fs";
import path from "node:path";
import { assertDeploymentJsonForSync } from "./validate-deployment-json";

const SPECS = [
  { jsonFile: "localhost.json", exportName: "RESERVEX_DEPLOYMENT_LOCALHOST", tsFile: "reservex-deployment-localhost.ts" },
  { jsonFile: "reservexCdk.json", exportName: "RESERVEX_DEPLOYMENT_CDK", tsFile: "reservex-deployment-cdk.ts" },
] as const;

/**
 * Regenera apps/web/src/generated/reservex-deployment-*.ts desde deployments/*.json.
 * Llamar tras cada deploy-local o al sincronizar manualmente con `npm run sync:web-deployments`.
 */
export function writeWebDeploymentExports(repoRoot: string) {
  const deploymentsDir = path.join(repoRoot, "deployments");
  const generatedDir = path.join(repoRoot, "apps", "web", "src", "generated");
  fs.mkdirSync(generatedDir, { recursive: true });

  for (const spec of SPECS) {
    const jsonPath = path.join(deploymentsDir, spec.jsonFile);
    if (!fs.existsSync(jsonPath)) continue;
    const deployment = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    assertDeploymentJsonForSync(jsonPath, deployment);
    const body = `/* Autogenerado desde deployments/${spec.jsonFile} el ${new Date().toISOString()}. No editar a mano. */
export const ${spec.exportName} = ${JSON.stringify(deployment, null, 2)} as const;
`;
    fs.writeFileSync(path.join(generatedDir, spec.tsFile), body);
  }

  const shim = `/* Autogenerado. Preferí deploymentForChainId() en lib/active-deployment.ts para el snapshot por red. */
export { RESERVEX_CONTRACT_ABIS as RESERVEX_ABIS } from "./reservex-contract-abis";
export { RESERVEX_DEPLOYMENT_LOCALHOST } from "./reservex-deployment-localhost";
export { RESERVEX_DEPLOYMENT_CDK } from "./reservex-deployment-cdk";
`;
  fs.writeFileSync(path.join(generatedDir, "reservex-local.ts"), shim);
}
