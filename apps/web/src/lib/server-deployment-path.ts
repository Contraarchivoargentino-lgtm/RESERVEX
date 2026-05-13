import path from "node:path";

export function monorepoRootFromWeb(): string {
  return path.resolve(process.cwd(), "..", "..");
}

/**
 * JSON de deployment usado por API server de Next.
 * - `RESERVEX_DEPLOYMENT_PATH`: ruta absoluta o relativa al repo
 * - `RESERVEX_DEPLOYMENT_PROFILE=localhost|cdk`: elige `localhost.json` vs `reservexCdk.json`
 */
export function getServerDeploymentJsonPath(): string {
  const custom = process.env.RESERVEX_DEPLOYMENT_PATH?.trim();
  if (custom) {
    return custom.startsWith("/") ? custom : path.join(monorepoRootFromWeb(), custom);
  }
  const profile = (process.env.RESERVEX_DEPLOYMENT_PROFILE ?? "localhost").trim().toLowerCase();
  const file =
    profile === "cdk" || profile === "reservexcdk" || profile === "reservex-cdk"
      ? "reservexCdk.json"
      : "localhost.json";
  return path.join(monorepoRootFromWeb(), "deployments", file);
}
