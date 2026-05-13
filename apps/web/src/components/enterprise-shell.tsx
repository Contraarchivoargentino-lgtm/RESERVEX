"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building2,
  KeyRound,
  BookOpen,
  LineChart,
  Webhook,
  ArrowLeft,
  FileText,
  Activity,
} from "lucide-react";

const nav: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { href: "/enterprise", label: "Inicio API", icon: Building2 },
  { href: "/enterprise/dashboard", label: "Panel API", icon: LayoutDashboard },
  { href: "/enterprise/keys", label: "Claves API", icon: KeyRound },
  { href: "/enterprise/docs", label: "Documentación API", icon: BookOpen },
  { href: "/enterprise/market-maker", label: "Market maker", icon: LineChart },
  { href: "/enterprise/webhooks", label: "Webhooks (mock)", icon: Webhook },
  { href: "/enterprise/reports", label: "Informes", icon: FileText },
  { href: "/enterprise/status", label: "Estado", icon: Activity },
];

export function EnterpriseShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-[100dvh]">
      <aside
        className={cn(
          "hidden w-56 shrink-0 border-r border-white/[0.06] bg-rx-surface/80 p-3 backdrop-blur-md motion-reduce:backdrop-blur-none lg:block",
        )}
      >
        <div className="mb-6 px-2">
          <Link href="/enterprise" className="block text-[0.65rem] font-semibold uppercase tracking-widest text-rx-accent">
            ReserveX API
          </Link>
          <p className="text-xs text-rx-muted">Área empresa / integradores</p>
        </div>
        <nav className="space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/enterprise"
                ? pathname === "/enterprise"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  active ? "rx-tab-active" : "rx-tab-idle",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 border-t border-rx-line px-2 pt-4 text-xs">
          <Link href="/app/dashboard" className="inline-flex items-center gap-1 text-rx-muted hover:text-rx-accent">
            <ArrowLeft className="h-3 w-3" />
            App usuario
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="border-b border-rx-line bg-rx-canvas/90 px-4 py-2 text-[11px] leading-snug text-rx-muted">
          <strong className="text-rx-ink">Enterprise / API (documentación y stubs).</strong> Webhooks, market maker y partes de keys son
          lite o mock; la vía productiva de quote y build está en Next <code className="font-mono text-rx-accent">/api/*</code> y en{" "}
          <code className="font-mono text-rx-accent">GET /meta</code> del servicio Express.
        </div>
        {children}
      </div>
    </div>
  );
}
