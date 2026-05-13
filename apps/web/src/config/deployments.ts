import path from "node:path";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";

export { getServerDeploymentJsonPath };

export function getDeploymentBasename(): string {
  return path.basename(getServerDeploymentJsonPath());
}

export function deploymentJsonIsLocalhostArtifact(filePath: string): boolean {
  return path.basename(filePath).toLowerCase() === "localhost.json";
}
