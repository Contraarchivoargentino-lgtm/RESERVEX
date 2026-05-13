import { NextResponse } from "next/server";
import { allowMockData, isProductionBuild } from "@/lib/data-source";
import { readApiKeyFromRequest, validateApiKeyWithScopes } from "@/lib/api-key-store";

export function isApiKeyEnforcementEnabled(): boolean {
  return isProductionBuild() && process.env.RESERVEX_API_ENFORCE_KEYS === "1";
}

/** Navegador mismo sitio (Sec-Fetch-Site) evita exigir clave salvo modo estricto. */
function allowSameOriginBrowserBypass(req: Request): boolean {
  if (process.env.RESERVEX_API_ENFORCE_KEYS_STRICT === "1") return false;
  const site = req.headers.get("sec-fetch-site");
  return site === "same-origin" || site === "same-site";
}

/** null = permitir; Response = devolver tal cual. */
export async function requireApiScopes(req: Request, scopes: string[]): Promise<Response | null> {
  if (!isApiKeyEnforcementEnabled() || allowMockData()) return null;
  if (allowSameOriginBrowserBypass(req)) return null;
  const k = readApiKeyFromRequest(req);
  const rec = await validateApiKeyWithScopes(k, scopes);
  if (!rec) {
    return NextResponse.json(
      { error: "api_key_required", message: "Se requiere API key válida con los permisos indicados.", scopes },
      { status: 401 },
    );
  }
  return null;
}
