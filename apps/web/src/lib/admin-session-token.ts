/**
 * Sesión admin: cookie firmada (Web Crypto, compatible con Edge middleware).
 * Producción: definí RESERVEX_ADMIN_SESSION_SECRET (>= 16 chars) o sesiones solo Redis (Upstash).
 */

const COOKIE_SEP = ".";
const DEV_SESSION_SECRET_FALLBACK =
  "reservex-local-dev-session-secret-min-32chars";

/** Secreto HMAC; en dev sin env usa fallback local (nunca en producción). */
export function getAdminSessionSecretResolved(): string | null {
  const s = process.env.RESERVEX_ADMIN_SESSION_SECRET?.trim();
  if (s) return s;
  if (process.env.NODE_ENV === "production") return null;
  return DEV_SESSION_SECRET_FALLBACK;
}

function encUtf8(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

function toBase64Url(data: ArrayBuffer): string {
  const bytes = new Uint8Array(data);
  return toBase64UrlBytes(bytes);
}

function toBase64UrlBytes(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!);
  const b64 = btoa(bin);
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): Uint8Array {
  let b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encUtf8(secret) as BufferSource,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

async function signBytes(secret: string, payload: string): Promise<string> {
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encUtf8(payload) as BufferSource);
  return toBase64Url(sig);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i)! ^ b.charCodeAt(i)!;
  return x === 0;
}

export type AdminJwtPayload = { v: 1; iat: number; exp: number; jti: string };

export async function signAdminSessionToken(secret: string, maxAgeSec: number): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: AdminJwtPayload = {
    v: 1,
    iat: now,
    exp: now + maxAgeSec,
    jti: crypto.randomUUID(),
  };
  const payloadJson = JSON.stringify(payload);
  const payloadB64 = toBase64UrlBytes(encUtf8(payloadJson));
  const sig = await signBytes(secret, payloadB64);
  return `${payloadB64}${COOKIE_SEP}${sig}`;
}

export async function verifyAdminSessionToken(secret: string, cookieValue: string): Promise<boolean> {
  const i = cookieValue.indexOf(COOKIE_SEP);
  if (i <= 0) return false;
  const payloadB64 = cookieValue.slice(0, i);
  const sigB64 = cookieValue.slice(i + 1);
  if (!payloadB64 || !sigB64) return false;
  const expected = await signBytes(secret, payloadB64);
  if (!timingSafeEqual(expected, sigB64)) return false;
  let payload: AdminJwtPayload;
  try {
    const raw = fromBase64Url(payloadB64);
    const txt = new TextDecoder().decode(raw);
    payload = JSON.parse(txt) as AdminJwtPayload;
  } catch {
    return false;
  }
  if (payload.v !== 1 || !payload.exp) return false;
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp < now) return false;
  return true;
}
