/**
 * Modo de despliegue lógico (fuente única para guards y etiquetas UI).
 * Preferí definir APP_ENV y NEXT_PUBLIC_APP_ENV con el mismo valor para evitar desalineación servidor/cliente.
 */

export type AppEnvironment = "local" | "testnet" | "production";

export function normalizeAppEnvironment(raw: string | undefined): AppEnvironment {
  const v = (raw ?? "").trim().toLowerCase();
  if (v === "production" || v === "mainnet" || v === "prod") return "production";
  if (v === "testnet" || v === "staging") return "testnet";
  if (!v) return "local";
  if (v === "local" || v === "development" || v === "dev") return "local";
  return "local";
}

/** Resuelve entorno en servidor y cliente (APP_ENV tiene prioridad si existe en runtime Node). */
export function getRuntimeEnvironment(): AppEnvironment {
  const fused = process.env.APP_ENV ?? process.env.NEXT_PUBLIC_APP_ENV;
  return normalizeAppEnvironment(fused);
}

export function runtimeLabelEs(env: AppEnvironment): string {
  switch (env) {
    case "production":
      return "PRODUCTION";
    case "testnet":
      return "TESTNET";
    default:
      return "LOCAL DEV";
  }
}

export function runtimeDisclosureEs(env: AppEnvironment): string {
  switch (env) {
    case "production":
      return "Sistema conectado a entorno productivo.";
    case "testnet":
      return "Sistema conectado a testnet. Operación de prueba, no valor real.";
    default:
      return "Sistema corriendo en entorno local. No hay usuarios públicos ni operación real externa.";
  }
}
