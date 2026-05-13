import { verifyAdminSessionToken, getAdminSessionSecretResolved } from "@/lib/admin-session-token";
import { isUpstashConfigured, upstashDel, upstashGet } from "@/lib/upstash-rest";

export const ADMIN_COOKIE = "rx_admin_session";
const REDIS_PREFIX = "rx:adm:sess:";

function isRedisSessionCookie(value: string): boolean {
  return /^[a-f0-9]{64}$/i.test(value);
}

export async function verifyAdminSession(cookieValue: string | undefined | null): Promise<boolean> {
  if (!cookieValue) return false;
  if (isUpstashConfigured() && isRedisSessionCookie(cookieValue)) {
    const v = await upstashGet(`${REDIS_PREFIX}${cookieValue}`);
    return v === "1";
  }
  const secret = getAdminSessionSecretResolved();
  if (!secret) return false;
  return verifyAdminSessionToken(secret, cookieValue);
}

export async function revokeAdminSession(cookieValue: string | undefined): Promise<void> {
  if (!cookieValue) return;
  if (isUpstashConfigured() && isRedisSessionCookie(cookieValue)) {
    await upstashDel(`${REDIS_PREFIX}${cookieValue}`).catch(() => {});
  }
}
