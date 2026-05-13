import path from "node:path";

/** Raíz del monorepo (apps/indexer → ../../) */
export function indexerMonorepoRoot(): string {
  return path.resolve(process.cwd(), "..", "..");
}

/**
 * JSON de deployment (misma convención que `apps/web` server-deployment-path):
 * - `RESERVEX_DEPLOYMENT_PATH`: absoluta o relativa al repo
 * - `RESERVEX_DEPLOYMENT_PROFILE=localhost|cdk`: elige archivo bajo deployments/
 */
export function getIndexerDeploymentJsonPath(): string {
  const root = indexerMonorepoRoot();
  const custom = process.env.RESERVEX_DEPLOYMENT_PATH?.trim();
  if (custom) {
    return path.isAbsolute(custom) ? custom : path.join(root, custom);
  }
  const profile = (process.env.RESERVEX_DEPLOYMENT_PROFILE ?? "localhost").trim().toLowerCase();
  const file =
    profile === "cdk" || profile === "reservexcdk" || profile === "reservex-cdk"
      ? "reservexCdk.json"
      : "localhost.json";
  return path.join(root, "deployments", file);
}
