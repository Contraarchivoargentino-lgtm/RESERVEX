import { NextResponse } from "next/server";
import { getAddress, isAddress } from "viem";
import { getServerPublicClient } from "@/lib/server-chain";
import { rateLimitForRequest } from "@/lib/rate-limit";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "contract-bytecode", 120))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const url = new URL(req.url);
  const raw = url.searchParams.get("address")?.trim() ?? "";
  if (!isAddress(raw)) {
    return NextResponse.json({ error: "invalid_address" }, { status: 400 });
  }
  const address = getAddress(raw);
  const client = getServerPublicClient();
  if (!client) {
    return NextResponse.json(
      { error: "rpc_unconfigured", message: "Definí RESERVEX_RPC_URL o INDEXER_RPC_URL en el servidor." },
      { status: 503 },
    );
  }
  try {
    const code = await client.getBytecode({ address });
    const present = Boolean(code && code !== "0x");
    return NextResponse.json({
      source: "rpc",
      address,
      bytecodePresent: present,
      bytecodeLengthBytes: present && code ? (code.length - 2) / 2 : 0,
    });
  } catch (e) {
    return NextResponse.json(
      { error: "rpc_error", message: e instanceof Error ? e.message : "rpc" },
      { status: 502 },
    );
  }
}
