import { NextResponse } from "next/server";
import { isAddress } from "viem";
import { getRuntimeEnvironment } from "@/config/app-environment";
import { getServerPublicClient, serverContractAddresses } from "@/lib/server-chain";
import { rateLimitForRequest } from "@/lib/rate-limit";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "contracts-status", 120))) {
    return NextResponse.json({ ok: false, errors: ["rate_limit"] }, { status: 429 });
  }
  const timestamp = new Date().toISOString();
  const environment = getRuntimeEnvironment();
  const client = getServerPublicClient();
  const addrs = serverContractAddresses();
  const keys = ["router", "factory", "riskManager", "feeManager", "arbitrageExecutor"] as const;
  const data: Record<string, { configured: boolean; hasBytecode: boolean | null }> = {};
  const errors: string[] = [];
  if (!client) errors.push("rpc_unconfigured");

  for (const k of keys) {
    const raw = addrs[k];
    const configured = Boolean(raw && isAddress(raw));
    let hasBytecode: boolean | null = null;
    if (client && configured && raw) {
      try {
        const code = await client.getBytecode({ address: raw });
        hasBytecode = Boolean(code && code !== "0x");
        if (!hasBytecode) errors.push(`no_bytecode_${k}`);
      } catch {
        errors.push(`bytecode_check_${k}_failed`);
      }
    } else if (environment !== "local" && !configured) {
      errors.push(`missing_env_${k}`);
    }
    data[k] = { configured, hasBytecode };
  }

  const ok = errors.length === 0;
  return NextResponse.json(
    { ok, environment, source: "rpc+env", timestamp, warnings: [], errors, data },
    { status: ok ? 200 : 503 },
  );
}
