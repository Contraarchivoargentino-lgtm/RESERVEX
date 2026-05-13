"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Tablero maestro",
  mapa: "Mapa de navegación",
  swap: "Facilidad de canje",
  pools: "Mercados (pools)",
  liquidity: "Liquidez",
  add: "Ingreso de reservas",
  remove: "Retiro de reservas",
  arbitrage: "Arbitraje institucional",
  chain: "Red y protocolo",
  treasury: "Tesorería protocolaria",
  risk: "Política de riesgo",
  analytics: "Indicadores",
  portfolio: "Portfolio",
  "live-status": "Estado vivo",
  terminal: "Terminal",
  "lp-cockpit": "LP Cockpit",
  settings: "Configuración",
  history: "Historial",
  "risk-warnings": "Advertencias de riesgo",
  docs: "Documentación",
  "enterprise-api": "API empresarial",
  enterprise: "API empresarial",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "app") return null;

  const tail = parts.slice(1);

  return (
    <nav aria-label="Migas de pan" className="flex min-w-0 flex-wrap items-center gap-1 text-xs text-rx-muted">
      <Link
        href="/"
        className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-rx-muted transition-colors hover:bg-rx-accentDim hover:text-rx-ink"
      >
        <Home className="h-3 w-3" />
        <span className="sr-only">Portada pública</span>
      </Link>
      <ChevronRight className="h-3 w-3 shrink-0 opacity-40" aria-hidden />
      {tail.length === 0 ? (
        <span className="font-medium text-rx-ink">Consola</span>
      ) : (
        <>
          <Link href="/app/dashboard" className="rounded-md px-1.5 py-0.5 transition-colors hover:bg-rx-accentDim hover:text-rx-ink">
            Consola
          </Link>
          {tail.map((seg, i) => {
            const href = `/app/${tail.slice(0, i + 1).join("/")}`;
            const label = SEGMENT_LABELS[seg] ?? seg.replace(/-/g, " ");
            const isLast = i === tail.length - 1;
            return (
              <span key={href} className="flex min-w-0 items-center gap-1">
                <ChevronRight className="h-3 w-3 shrink-0 opacity-40" aria-hidden />
                {isLast ? (
                  <span className="truncate font-medium text-rx-ink">{label}</span>
                ) : (
                  <Link href={href} className="truncate rounded-md px-1.5 py-0.5 hover:bg-rx-accentDim hover:text-rx-ink">
                    {label}
                  </Link>
                )}
              </span>
            );
          })}
        </>
      )}
    </nav>
  );
}
