import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAdminSession } from "@/lib/admin-session-verify";

function buildCorsHeaders(request: NextRequest): Record<string, string> | null {
  const raw = process.env.RESERVEX_API_CORS_ORIGINS?.trim();
  if (!raw) return null;
  const origins = raw.split(",").map((s) => s.trim()).filter(Boolean);
  const origin = request.headers.get("origin");
  let allow: string | null = null;
  if (origins.includes("*")) {
    if (process.env.NODE_ENV === "production") return null;
    allow = "*";
  } else if (origin && origins.includes(origin)) {
    allow = origin;
  }
  if (!allow) return null;
  const h: Record<string, string> = {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  };
  if (allow !== "*") h["Access-Control-Allow-Credentials"] = "true";
  return h;
}

function withHeaders(base: NextResponse, extra: Record<string, string> | null): NextResponse {
  if (!extra) return base;
  Object.entries(extra).forEach(([k, v]) => base.headers.set(k, v));
  return base;
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (pathname.startsWith("/api")) {
    const cors = buildCorsHeaders(request);
    if (request.method === "OPTIONS") {
      if (cors) return new NextResponse(null, { status: 204, headers: new Headers(cors) });
      return NextResponse.next();
    }
    return withHeaders(NextResponse.next(), cors);
  }

  if (pathname.startsWith("/admin/login")) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get("rx_admin_session")?.value;
  const ok = await verifyAdminSession(cookie);
  if (!ok) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/:path*"],
};
