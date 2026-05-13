import { cookies } from "next/headers";
import { verifyAdminSession, ADMIN_COOKIE } from "@/lib/admin-session-verify";

export { ADMIN_COOKIE, verifyAdminSession, revokeAdminSession } from "@/lib/admin-session-verify";
export { issueAdminSessionValue } from "@/lib/admin-session-issue";

export function getAdminPassword(): string {
  return process.env.RESERVEX_ADMIN_PASSWORD?.trim() || "reservex-admin-dev";
}

export async function isAdminRequest(): Promise<boolean> {
  const c = cookies().get(ADMIN_COOKIE);
  return verifyAdminSession(c?.value);
}
