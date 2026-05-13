import { NextResponse } from "next/server";
import { getRuntimeEnvironment } from "@/config/app-environment";
import { getServerPublicClient, getServerRpcUrl } from "@/lib/server-chain";
import { sanitizeRpcUrlForDisplay } from "@/config/chains";
import { rateLimitForRequest } from "@/lib/rate-limit";

/** Estado de cadena vía RPC servidor (alias semántico de /api/chain-status con envelope estable). */
export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "chain-status-nested", 120))) {
    return NextResponse.json({ ok: false, errors: ["rate_limit"], warnings: [], data: {}, timestamp: new Date().toISOString() }, { status: 429 });
  }
  const timestamp = new Date().toISOString();
  const environment = getRuntimeEnvironment();
  const client = getServerPublicClient();
  if (!client) {
    return NextResponse.json(
      {
        ok: false,
        environment,
        source: "rpc",
        timestamp,
        warnings: [],
        errors: ["rpc_unconfigured"],
        data: { rpcUrlSanitized: sanitizeRpcUrlForDisplay(getServerRpcUrl()) },
      },
      { status: 503 },
    );
  }
  try {
    const [block, gas] = await Promise.all([client.getBlockNumber(), client.getGasPrice()]);
    return NextResponse.json({
      ok: true,
      environment,
      source: "rpc",
      timestamp,
      warnings: [],
      errors: [],
      data: {
        chainId: client.chain.id,
        blockNumber: block.toString(),
        gasPriceWei: gas.toString(),
        rpcUrlSanitized: sanitizeRpcUrlForDisplay(getServerRpcUrl()),
      },
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        environment,
        source: "rpc",
        timestamp,
        warnings: [],
        errors: [e instanceof Error ? e.message : "rpc_error"],
        data: { rpcUrlSanitized: sanitizeRpcUrlForDisplay(getServerRpcUrl()) },
      },
      { status: 502 },
    );
  }
}
