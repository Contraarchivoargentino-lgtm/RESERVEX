"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS: { href: string; label: string; hint: string }[] = [
  { href: "/docs/api", label: "API", hint: "REST Next / Express y contrato no custodial" },
  { href: "/docs/security", label: "Seguridad", hint: "Modelo de amenazas y controles" },
  { href: "/docs/economics", label: "Economía", hint: "Política y tesorería" },
  { href: "/docs/runbook", label: "Runbook", hint: "Operación de cadena" },
  { href: "/docs/architecture", label: "Arquitectura", hint: "Componentes del sistema" },
];

export function DocsChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[var(--rx-canvas)] text-rx-ink">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[var(--rx-canvas)]/80 backdrop-blur-md backdrop-saturate-150">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/docs" className="flex items-center gap-2 text-rx-accent">
            <BookOpen className="h-5 w-5" />
            <span className="text-sm font-semibold tracking-wide">ReserveX Docs</span>
          </Link>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link href="/" className="text-rx-muted hover:text-rx-accent">
              Portada →
            </Link>
            <Link href="/app/dashboard" className="text-rx-muted hover:text-rx-accent">
              App →
            </Link>
            <Link href="/enterprise" className="text-rx-muted hover:text-rx-accent">
              Enterprise API →
            </Link>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl flex-wrap gap-1 border-t border-white/[0.06] px-2 py-2">
          <Link
            href="/docs"
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs transition-colors",
              pathname === "/docs" ? "rx-tab-active" : "rx-tab-idle",
            )}
          >
            Índice
            <ChevronRight className="h-3 w-3 opacity-50" />
          </Link>
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                title={l.hint}
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs transition-colors",
                  active ? "rx-tab-active" : "rx-tab-idle",
                )}
              >
                {l.label}
                <ChevronRight className="h-3 w-3 opacity-50" />
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="rx-page mx-auto max-w-5xl px-4 py-8 text-rx-ink">{children}</main>
    </div>
  );
}
