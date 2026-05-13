import { NextResponse } from "next/server";
import { readIndexedState } from "@/lib/indexer-store";
import { allowMockData } from "@/lib/data-source";
import { rateLimitForRequest } from "@/lib/rate-limit";

export async function GET(req: Request) {
  if (!(await rateLimitForRequest(req, "treasury", 120))) {
    return NextResponse.json({ error: "rate_limit" }, { status: 429 });
  }
  const indexed = await readIndexedState();
  if (indexed) {
    return NextResponse.json({
      source: "indexer",
      indexedAt: indexed.indexedAt,
      treasuryEvents: indexed.treasuryEvents,
    });
  }
  if (!allowMockData()) {
    return NextResponse.json({ error: "indexer_required" }, { status: 503 });
  }
  return NextResponse.json({
    treasury: { mUSDC: "128400000000", mUSDT: "64200000000" },
    riskFund: { mUSDC: "18200000000" },
    growthFund: { mUSDT: "6900000000" },
  });
}
