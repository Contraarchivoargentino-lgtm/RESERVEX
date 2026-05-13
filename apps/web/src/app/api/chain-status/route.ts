import { NextResponse } from "next/server";
import { getServerPublicClient, getServerRpcUrl } from "@/lib/server-chain";
import { rateLimitForRequest } from "@/lib/rate-limit";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "chain-status", 120))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const client = getServerPublicClient();
  if (!client) {
    return NextResponse.json(
      { error: "rpc_unconfigured", message: "Definí RESERVEX_RPC_URL o INDEXER_RPC_URL en el servidor." },
      { status: 503 },
    );
  }
  try {
    const [block, gas] = await Promise.all([client.getBlockNumber(), client.getGasPrice()]);
    return NextResponse.json({
      source: "rpc",
      chainId: client.chain?.id,
      rpcUrl: getServerRpcUrl() ?? null,
      blockNumber: block.toString(),
      gasPriceWei: gas.toString(),
    });
  } catch (e) {
    return NextResponse.json({ error: "rpc_error", message: e instanceof Error ? e.message : "rpc" }, { status: 502 });
  }
}
