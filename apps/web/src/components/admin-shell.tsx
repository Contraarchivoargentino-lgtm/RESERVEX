"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Droplets,
  Coins,
  Percent,
  Landmark,
  ShieldAlert,
  GitBranch,
  KeyRound,
  LineChart,
  ScrollText,
  Blocks,
  Settings,
  LogOut,
  ArrowLeft,
  PieChart,
} from "lucide-react";

const nav: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { href: "/admin", label: "Panel admin", icon: LayoutDashboard },
  { href: "/admin/economics", label: "Economía", icon: PieChart },
  { href: "/admin/pools", label: "Pools", icon: Droplets },
  { href: "/admin/tokens", label: "Tokens", icon: Coins },
  { href: "/admin/fees", label: "Comisiones", icon: Percent },
  { href: "/admin/treasury", label: "Tesorería", icon: Landmark },
  { href: "/admin/risk", label: "Riesgo", icon: ShieldAlert },
  { href: "/admin/arbitrage", label: "Arbitraje", icon: GitBranch },
  { href: "/admin/api", label: "API keys", icon: KeyRound },
  { href: "/admin/analytics", label: "Analytics", icon: LineChart },
  { href: "/admin/audit-logs", label: "Audit log", icon: ScrollText },
  { href: "/admin/chain", label: "Chain ops", icon: Blocks },
  { href: "/admin/settings", label: "Sistema", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-[100dvh]">
      <aside
        className={cn(
          "hidden w-56 shrink-0 border-r border-white/[0.06] bg-rx-canvas/90 p-3 backdrop-blur-md motion-reduce:backdrop-blur-none lg:block",
        )}
      >
        <div className="mb-4 px-2">
          <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-amber-500/90">ReserveX Admin</p>
          <p className="text-[11px] text-rx-muted">MVP testnet · acceso restringido</p>
        </div>
        <nav className="max-h-[calc(100vh-8rem)] space-y-0.5 overflow-y-auto pr-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const activeFinal =
              item.href === "/admin"
                ? pathname === "/admin" || pathname === "/admin/dashboard"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  activeFinal ? "rx-tab-active" : "rx-tab-idle",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 space-y-2 border-t border-rx-line px-2 pt-3 text-xs">
          <Link href="/" className="block text-rx-muted hover:text-rx-accent">
            <span className="inline-flex items-center gap-1">
              <ArrowLeft className="h-3 w-3" />
              Portada
            </span>
          </Link>
          <button type="button" onClick={logout} className="flex items-center gap-1 text-rx-muted hover:text-rose-400">
            <LogOut className="h-3 w-3" />
            Cerrar sesión
          </button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="border-b border-amber-500/25 bg-amber-500/10 px-4 py-2 text-[11px] leading-snug text-amber-100">
          <strong className="text-amber-50">Consola MVP.</strong> Las acciones que mutan protocolo on-chain requieren contratos/roles
          implementados; si una pantalla no muestra hash de tx, está pendiente o es solo lectura. No se simula éxito de gobernanza.
        </div>
        {children}
      </div>
    </div>
  );
}
