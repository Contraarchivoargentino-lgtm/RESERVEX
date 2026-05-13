import path from "node:path";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";

export { getServerDeploymentJsonPath };

export function getDeploymentBasename(): string {
  if (process.env.RESERVEX_DEPLOYMENT_JSON?.trim()) return "deployment-env.json";
  const u = process.env.RESERVEX_DEPLOYMENT_URL?.trim();
  if (u) {
    try {
      return path.basename(new URL(u).pathname) || "deployment-remote.json";
    } catch {
      return "deployment-remote.json";
    }
  }
  return path.basename(getServerDeploymentJsonPath());
}

export function deploymentJsonIsLocalhostArtifact(filePath: string): boolean {
  return path.basename(filePath).toLowerCase() === "localhost.json";
}
