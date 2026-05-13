import { type AppEnvironment, getRuntimeEnvironment } from "@/config/app-environment";
import { deploymentJsonIsLocalhostArtifact, getServerDeploymentJsonPath } from "@/config/deployments";
import { getExpectedServerRpcUrl } from "@/config/chains";

export function rpcUrlLooksLocalhost(url: string | undefined): boolean {
  if (!url?.trim()) return true;
  const u = url.toLowerCase();
  return (
    u.includes("127.0.0.1") ||
    u.includes("localhost") ||
    u.includes("0.0.0.0") ||
    u.includes(":8545")
  );
}

/** Validaciones de política (no E/S). Devuelve mensajes en español. */
export function collectEnvironmentPolicyViolations(env: AppEnvironment = getRuntimeEnvironment()): string[] {
  const out: string[] = [];
  const dep = getServerDeploymentJsonPath();
  const rpc = getExpectedServerRpcUrl();

  if (env === "testnet" || env === "production") {
    if (deploymentJsonIsLocalhostArtifact(dep)) {
      out.push(
        `${env.toUpperCase()}: está prohibido usar deployments/localhost.json (ruta actual: ${dep}). Definí otro JSON o RESERVEX_DEPLOYMENT_PATH.`,
      );
    }
    if (rpcUrlLooksLocalhost(rpc)) {
      out.push(
        `${env.toUpperCase()}: el RPC del servidor parece local (localhost / 127.0.0.1 / :8545). Configurá RESERVEX_RPC_URL (u homólogo) con un endpoint de red pública o VPC.`,
      );
    }
  }

  return out;
}
