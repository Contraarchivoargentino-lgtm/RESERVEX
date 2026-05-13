import fs from "node:fs";
import path from "node:path";
import { getServerDeploymentJsonPath } from "@/lib/server-deployment-path";

/** Origen del JSON de deployment (Vercel / serverless sin `deployments/*.json` en disco). */
export type DeploymentJsonSource =
  | { kind: "json_env"; label: "RESERVEX_DEPLOYMENT_JSON" }
  | { kind: "url"; label: string }
  | { kind: "file"; label: string };

const FETCH_TIMEOUT_MS = 15_000;

/** True si el deployment viene de env remoto (no del árbol `deployments/` del monorepo). */
export function usesRemoteDeploymentEnv(): boolean {
  return Boolean(process.env.RESERVEX_DEPLOYMENT_JSON?.trim() || process.env.RESERVEX_DEPLOYMENT_URL?.trim());
}

/** Etiqueta legible para logs, políticas y UI (sin secretos). */
export function getServerDeploymentResolutionSummary(): string {
  if (process.env.RESERVEX_DEPLOYMENT_JSON?.trim()) return "RESERVEX_DEPLOYMENT_JSON";
  const u = process.env.RESERVEX_DEPLOYMENT_URL?.trim();
  if (u) {
    try {
      const { host, pathname } = new URL(u);
      return `RESERVEX_DEPLOYMENT_URL (${host}${pathname.length > 48 ? pathname.slice(0, 48) + "…" : pathname})`;
    } catch {
      return "RESERVEX_DEPLOYMENT_URL";
    }
  }
  return getServerDeploymentJsonPath();
}

export function deploymentValidationContext(source: DeploymentJsonSource): string {
  if (source.kind === "file") return source.label;
  if (source.kind === "json_env") return "RESERVEX_DEPLOYMENT_JSON";
  return source.label.length > 200 ? `${source.label.slice(0, 200)}…` : source.label;
}

export function deploymentSourceBasename(source: DeploymentJsonSource): string {
  if (source.kind === "json_env") return "deployment-env.json";
  if (source.kind === "url") {
    try {
      return path.basename(new URL(source.label).pathname) || "deployment-remote.json";
    } catch {
      return "deployment-remote.json";
    }
  }
  return path.basename(source.label);
}

/**
 * Carga el objeto deployment: orden
 * 1) `RESERVEX_DEPLOYMENT_JSON` (string JSON, típico CI/Vercel si el JSON cabe en el límite del proveedor)
 * 2) `RESERVEX_DEPLOYMENT_URL` (HTTPS público al JSON, recomendado en serverless)
 * 3) Archivo local vía `RESERVEX_DEPLOYMENT_PATH` / `RESERVEX_DEPLOYMENT_PROFILE` (dev / Docker opcional)
 */
export async function loadDeploymentJsonObject(): Promise<{ raw: unknown; source: DeploymentJsonSource }> {
  const jsonEnv = process.env.RESERVEX_DEPLOYMENT_JSON?.trim();
  if (jsonEnv) {
    try {
      return { raw: JSON.parse(jsonEnv), source: { kind: "json_env", label: "RESERVEX_DEPLOYMENT_JSON" } };
    } catch (e) {
      throw new Error(`RESERVEX_DEPLOYMENT_JSON inválido: ${e instanceof Error ? e.message : "parse"}`);
    }
  }

  const url = process.env.RESERVEX_DEPLOYMENT_URL?.trim();
  if (url) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), FETCH_TIMEOUT_MS);
    try {
      const r = await fetch(url, {
        signal: ac.signal,
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const raw = await r.json();
      return { raw, source: { kind: "url", label: url } };
    } finally {
      clearTimeout(t);
    }
  }

  const p = getServerDeploymentJsonPath();
  if (!fs.existsSync(p)) {
    throw new Error(
      `No hay deployment en disco (${p}). En Vercel/serverless definí RESERVEX_DEPLOYMENT_URL (HTTPS al JSON) o RESERVEX_DEPLOYMENT_JSON. En local: deploy + RESERVEX_DEPLOYMENT_PROFILE / RESERVEX_DEPLOYMENT_PATH.`,
    );
  }
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  return { raw, source: { kind: "file", label: p } };
}
