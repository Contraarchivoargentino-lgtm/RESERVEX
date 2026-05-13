import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { isAddress } from "viem";

const isProd = process.env.NODE_ENV === "production";

export function safeErrorMessage(err: unknown): string {
  if (err instanceof Error) return isProd ? err.message.replace(/\s+at\s+.*/g, "").trim() || "error" : err.message;
  return "unknown_error";
}

export const apiHelmet = helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
});

export const apiLimiter = rateLimit({
  windowMs: 60_000,
  max: Number(process.env.API_RATE_LIMIT_MAX ?? 300),
  standardHeaders: true,
  legacyHeaders: false,
});

export function parsePositiveInt(q: unknown, fallback: number): number {
  const n = Number(q);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export function parseOptionalAddress(q: unknown): `0x${string}` | null {
  if (typeof q !== "string") return null;
  const t = q.trim();
  if (!t) return null;
  return isAddress(t) ? t : null;
}
