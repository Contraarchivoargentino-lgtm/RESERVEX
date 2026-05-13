import { NextResponse } from "next/server";
import type { ApiPlan } from "@/app/api/_lib/api-keys";
import { issueApiKey, listApiKeys } from "@/app/api/_lib/api-keys";
import { recordAdminAction } from "@/lib/admin-metrics";
import { isAdminRequest } from "@/lib/admin-session";

const PLANS: ApiPlan[] = ["free", "pro", "enterprise", "market_maker"];

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  return NextResponse.json({ keys: await listApiKeys() });
}

export async function POST(req: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  let plan: ApiPlan = "pro";
  try {
    const b = await req.json();
    if (b?.plan && PLANS.includes(b.plan)) plan = b.plan;
  } catch {
    /* default */
  }
  const rec = await issueApiKey(plan);
  recordAdminAction("api_key_issued", `${plan}:${rec.key.slice(0, 10)}…`);
  return NextResponse.json({ ok: true, plan: rec.plan, key: rec.key });
}
