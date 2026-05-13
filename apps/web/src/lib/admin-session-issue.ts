import { randomBytes } from "crypto";
import { signAdminSessionToken, getAdminSessionSecretResolved } from "@/lib/admin-session-token";
import { isUpstashConfigured, upstashSet } from "@/lib/upstash-rest";

const REDIS_PREFIX = "rx:adm:sess:";

export async function issueAdminSessionValue(maxAgeSec: number): Promise<string> {
  if (isUpstashConfigured()) {
    const id = randomBytes(32).toString("hex");
    await upstashSet(`${REDIS_PREFIX}${id}`, "1", maxAgeSec);
    return id;
  }
  const secret = getAdminSessionSecretResolved();
  if (!secret) {
    throw new Error("RESERVEX_ADMIN_SESSION_SECRET requerido cuando UPSTASH no está configurado.");
  }
  return signAdminSessionToken(secret, maxAgeSec);
}
