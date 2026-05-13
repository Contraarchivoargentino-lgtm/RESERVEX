import path from "path";
import os from "os";
import crypto from "crypto";
import bundleAnalyzer from "@next/bundle-analyzer";

function tmpDistDir() {
  const tag = crypto.createHash("sha1").update(process.cwd()).digest("hex").slice(0, 14);
  return path.join(os.tmpdir(), "reservex-next", tag);
}

const distDir = process.env.RESERVEX_NEXT_DIST_TMP === "1" ? tmpDistDir() : ".next";

const skipProdEnv =
  process.env.SKIP_PRODUCTION_ENV_CHECK === "1" ||
  /** `next lint` carga este config; no exigir WC/router/sesión si NODE_ENV=production viene del shell. */
  process.env.npm_lifecycle_event === "lint";

if (process.env.NODE_ENV === "production" && !skipProdEnv) {
  const wc = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim();
  if (!wc || wc.length < 8) {
    throw new Error("Producción: definí NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID (Reown / WalletConnect).");
  }
  const router = process.env.NEXT_PUBLIC_RESERVEX_ROUTER?.trim();
  if (!router || !/^0x[a-fA-F0-9]{40}$/.test(router)) {
    throw new Error("Producción: definí NEXT_PUBLIC_RESERVEX_ROUTER con la dirección del router desplegado.");
  }
  const hasUpstash =
    Boolean(process.env.UPSTASH_REDIS_REST_URL?.trim()) && Boolean(process.env.UPSTASH_REDIS_REST_TOKEN?.trim());
  const sessLen = process.env.RESERVEX_ADMIN_SESSION_SECRET?.trim().length ?? 0;
  if (!hasUpstash && sessLen < 16) {
    throw new Error(
      "Producción: sesión admin — definí UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN, o RESERVEX_ADMIN_SESSION_SECRET (≥16 caracteres).",
    );
  }
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-Frame-Options", value: "DENY" },
];

const localDevnetConnectSrc =
  process.env.NODE_ENV !== "production" || skipProdEnv
    ? ["http://127.0.0.1:*", "http://localhost:*", "ws://127.0.0.1:*", "ws://localhost:*"]
    : [];

if (process.env.RESERVEX_ENABLE_HSTS === "1") {
  securityHeaders.push({
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  });
}

if (process.env.RESERVEX_DISABLE_CSP !== "1") {
  securityHeaders.push({
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.walletconnect.com https://*.reown.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      ["connect-src 'self' https: wss:", ...localDevnetConnectSrc].join(" "),
      "frame-src 'self' https://*.walletconnect.com https://verify.walletconnect.com https://*.reown.com",
      "frame-ancestors 'none'",
    ].join("; "),
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir,
  /**
   * Si abrís la UI en http://127.0.0.1:3010 pero el dev server resuelve como localhost,
   * Next puede bloquear o degradar solicitudes cross-origin a `/_next/*` (CSS/JS). Listar el host IP evita HTML “sin estilos”.
   */
  allowedDevOrigins: ["127.0.0.1"],
  webpack: (config, { dev }) => {
    /**
     * Desactivar caché de Webpack en dev hace **cada** compilación y HMR mucho más lentos (insoportable en Mac + volúmenes lentos).
     * Solo forzá `RESERVEX_WEBPACK_NO_CACHE=1` si depurás un bug de caché corrupto.
     */
    if (dev && process.env.RESERVEX_WEBPACK_NO_CACHE === "1") {
      config.cache = false;
    }
    config.resolve.alias = {
      ...config.resolve.alias,
      "@react-native-async-storage/async-storage": false,
      "pino-pretty": false,
    };
    return config;
  },
  async redirects() {
    return [
      { source: "/app/enterprise-api", destination: "/enterprise", permanent: false },
      { source: "/app/enterprise-api/:path*", destination: "/enterprise", permanent: false },
      { source: "/admin/api-keys", destination: "/admin/api", permanent: false },
      { source: "/admin/api-keys/:path*", destination: "/admin/api", permanent: false },
      { source: "/enterprise/api-keys", destination: "/enterprise/keys", permanent: false },
      { source: "/enterprise/api-keys/:path*", destination: "/enterprise/keys", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "1" });

export default withBundleAnalyzer(nextConfig);
