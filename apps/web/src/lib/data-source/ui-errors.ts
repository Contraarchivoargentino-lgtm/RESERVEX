/** Mensajes UX breves para errores recurrentes (sin secretos). */
export const UI_ERROR_MESSAGES = {
  rpc_unconfigured: "RPC del servidor no configurado. Definí RESERVEX_RPC_URL o equivalente.",
  rpc_error: "La red no respondió al nodo RPC. Revisá que el chain esté levantado.",
  rpc_down: "Sin conexión RPC verificable en este momento.",
  wrong_network: "La wallet está en una red distinta al deployment activo.",
  missing_deployment: "No hay deployment válido (JSON generado / env). Ejecutá deploy o revisá perfil activo.",
  indexer_stale: "Indexer ausente o desactualizado; métricas de actividad no verificables.",
  rate_limit: "Demasiadas solicitudes. Probá de nuevo en unos segundos.",
  generic: "Algo salió mal. Revisá consola de red o documentación de entorno.",
} as const;

export type UiErrorKey = keyof typeof UI_ERROR_MESSAGES;

export function uiErrorMessage(key: UiErrorKey): string {
  return UI_ERROR_MESSAGES[key];
}
