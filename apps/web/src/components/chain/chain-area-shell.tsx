"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Blocks, Activity, Cable, FileCode2, Package, Fuel, Server, BookOpen, ArrowLeft, LayoutDashboard } from "lucide-react";

const NAV: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { href: "/chain/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chain/status", label: "Estado vivo", icon: Activity },
  { href: "/chain/rpc", label: "RPC", icon: Cable },
  { href: "/chain/contracts", label: "Contratos", icon: FileCode2 },
  { href: "/chain/deployment", label: "Deployment", icon: Package },
  { href: "/chain/gas", label: "Gas", icon: Fuel },
  { href: "/chain/cdk", label: "CDK", icon: Server },
  { href: "/chain/runbook", label: "Runbook", icon: BookOpen },
];

export function ChainAreaShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-[100dvh] bg-[var(--rx-canvas)]">
      <aside className="hidden w-[14.5rem] shrink-0 border-r border-white/[0.06] bg-rx-surface/80 p-3 backdrop-blur-md lg:block">
        <div className="mb-4 px-2">
          <div className="flex items-center gap-2 text-rx-accent">
            <Blocks className="h-5 w-5" />
            <span className="text-[0.65rem] font-semibold uppercase tracking-widest">ReserveX Chain</span>
          </div>
          <p className="mt-1 text-[11px] text-rx-muted">Infra y despliegue · operador</p>
        </div>
        <nav className="max-h-[calc(100vh-6rem)] space-y-0.5 overflow-y-auto pr-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  active ? "rx-tab-active" : "rx-tab-idle",
                )}
              >
                <Icon className="h-4 w-4 shrink-0 opacity-90" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 border-t border-rx-line px-2 pt-4">
          <Link href="/app/dashboard" className="inline-flex items-center gap-2 text-xs text-rx-muted hover:text-rx-accent">
            <ArrowLeft className="h-3 w-3" />
            Volver a la app
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}
