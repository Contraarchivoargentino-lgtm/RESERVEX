"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useChainId } from "wagmi";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/lib/store/settings-store";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { deploymentForChainId } from "@/lib/active-deployment";
import { useDeploymentResolutionWarning } from "@/hooks/use-active-reservex-deployment";
import {
  LayoutDashboard,
  Droplets,
  Repeat2,
  GitBranch,
  Building2,
  Landmark,
  LineChart,
  ShieldAlert,
  BookOpen,
  Settings,
  Blocks,
  PlusCircle,
  MinusCircle,
  History,
  AlertTriangle,
  Server,
  Layers,
  LayoutGrid,
  SquareTerminal,
  Activity,
  Wallet,
} from "lucide-react";

type NavItem = { href: string; label: string; labelShort: string; icon: React.ComponentType<{ className?: string }> };

function navGroups(institutional: boolean): { id: string; title: string; items: NavItem[] }[] {
  const L = (a: string, b: string) => (institutional ? a : b);

  const overview: NavItem[] = [
    { href: "/app/dashboard", label: L("Resumen operativo", "Overview"), labelShort: "Inicio", icon: LayoutDashboard },
  ];

  const market: NavItem[] = [
    { href: "/app/swap", label: "Swap", labelShort: "Swap", icon: Repeat2 },
    { href: "/app/pools", label: "Pools", labelShort: "Pools", icon: Droplets },
  ];

  const liquidity: NavItem[] = [
    { href: "/app/liquidity", label: L("Liquidez (centro)", "Liquidity"), labelShort: "Liq.", icon: Layers },
    { href: "/app/liquidity/add", label: L("Agregar liquidez", "Add"), labelShort: "+", icon: PlusCircle },
    { href: "/app/liquidity/remove", label: L("Retirar liquidez", "Remove"), labelShort: "−", icon: MinusCircle },
    { href: "/app/lp-cockpit", label: "LP Cockpit", labelShort: "LP", icon: LayoutGrid },
  ];

  const protocol: NavItem[] = [
    { href: "/app/arbitrage", label: L("Arbitraje / convergencia", "Arbitrage"), labelShort: "Arb", icon: GitBranch },
    { href: "/app/treasury", label: "Treasury", labelShort: "Teso.", icon: Landmark },
    { href: "/app/risk", label: "Risk", labelShort: "Riesgo", icon: ShieldAlert },
    { href: "/app/analytics", label: "Analytics", labelShort: "Datos", icon: LineChart },
  ];

  const operations: NavItem[] = [
    { href: "/app/terminal", label: "Terminal", labelShort: "Term", icon: SquareTerminal },
    { href: "/app/live-status", label: L("Estado vivo", "Live"), labelShort: "Live", icon: Activity },
    { href: "/app/portfolio", label: L("Portfolio", "Portfolio"), labelShort: "Portf.", icon: Wallet },
    { href: "/app/history", label: L("Historial", "History"), labelShort: "Tx", icon: History },
    { href: "/app/risk-warnings", label: L("Advertencias", "Warnings"), labelShort: "Avisos", icon: AlertTriangle },
  ];

  const integration: NavItem[] = [
    { href: "/chain/dashboard", label: L("Chain ops", "Chain"), labelShort: "Chain", icon: Blocks },
    { href: "/enterprise", label: L("Enterprise API", "Enterprise"), labelShort: "API", icon: Building2 },
    { href: "/admin/login", label: L("Admin protocolo", "Admin"), labelShort: "Adm", icon: Server },
    { href: "/docs", label: "Docs", labelShort: "Docs", icon: BookOpen },
    { href: "/app/settings", label: L("Ajustes UI", "Settings"), labelShort: "Conf.", icon: Settings },
  ];

  return [
    { id: "ov", title: L("Resumen", "Overview"), items: overview },
    { id: "mkt", title: L("Mercado", "Market"), items: market },
    { id: "liq", title: L("Liquidez", "Liquidity"), items: liquidity },
    { id: "proto", title: L("Protocolo", "Protocol"), items: protocol },
    { id: "ops", title: L("Operaciones", "Operations"), items: operations },
    { id: "int", title: L("Integración e infra", "Infra"), items: integration },
  ];
}

function navItemActive(pathname: string, href: string) {
  if (href === "/enterprise" || href === "/admin/login") return false;
  if (pathname === href) return true;
  if (href === "/app/pools") return pathname.startsWith("/app/pools");
  if (href === "/app/liquidity") return pathname.startsWith("/app/liquidity");
  if (href === "/app/history") return pathname.startsWith("/app/history");
  if (href === "/chain/dashboard") return pathname.startsWith("/chain");
  if (href === "/docs") return pathname.startsWith("/docs");
  return false;
}

function flatNavList(groups: ReturnType<typeof navGroups>) {
  return groups.flatMap((g) => g.items);
}

function DeploymentStatusStrip() {
  const chainId = useChainId();
  const warn = useDeploymentResolutionWarning();
  const dep = deploymentForChainId(chainId);
  const label =
    typeof dep === "object" && dep && "network" in dep && typeof (dep as { network?: string }).network === "string"
      ? `${(dep as { network: string }).network} (${(dep as { chainId?: number }).chainId ?? "?"})`
      : `chainId ${(dep as { chainId?: number }).chainId ?? "?"}`;

  return (
    <div className="space-y-2">
      {warn ? (
        <div className="rounded-md border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-[11px] leading-snug text-amber-100">
          {warn}
        </div>
      ) : null}
      <div className="text-[10px] text-rx-muted">
        Wallet chainId <span className="font-mono text-rx-ink">{chainId}</span>
        {" · "}
        Deployment activo (heurística cliente): <span className="text-rx-ink">{label}</span>
        {" · "}
        <Link href="/chain/dashboard" className="text-rx-accent hover:underline">
          Chain / RPC
        </Link>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const institutionalMode = useSettingsStore((s) => s.institutionalMode);
  const showOmniFooter = useSettingsStore((s) => s.showOmniFooter);
  const density = useSettingsStore((s) => s.density);

  const groups = navGroups(institutionalMode);
  const allItems = flatNavList(groups);

  const mobileItems = [
    allItems.find((i) => i.href === "/app/dashboard")!,
    allItems.find((i) => i.href === "/app/swap")!,
    allItems.find((i) => i.href === "/app/pools")!,
    allItems.find((i) => i.href === "/app/lp-cockpit")!,
    allItems.find((i) => i.href === "/enterprise")!,
  ].filter(Boolean);

  return (
    <div className="flex min-h-[100dvh]">
      <aside
        className={cn(
          "hidden w-[17.5rem] shrink-0 border-r border-white/[0.06] bg-rx-surface/80 p-4 backdrop-blur-md motion-reduce:backdrop-blur-none lg:block",
        )}
      >
        <div className="mb-6 px-2">
          <Link href="/app/dashboard" className="group block rounded-lg outline-none ring-rx-accent/0 focus-visible:ring-2 focus-visible:ring-rx-accent">
            <div className="rx-heading-serif text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-rx-accent">ReserveX</div>
            <div className="text-lg font-semibold text-rx-ink">
              {institutionalMode ? "Infra DeFi no custodial" : "Liquidity OS"}
            </div>
          </Link>
          <div className="rx-brass-rule mt-3" />
        </div>
        <nav className="max-h-[calc(100vh-6rem)] space-y-5 overflow-y-auto pb-8 pr-1">
          {groups.map((group) => (
            <div key={group.id}>
              <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-rx-muted">{group.title}</div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = navItemActive(pathname, item.href);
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
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={cn(
            "flex flex-col gap-2 border-b border-white/[0.07] px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
            "bg-[var(--rx-canvas)]/75 backdrop-blur-md backdrop-saturate-150 max-lg:backdrop-blur-none motion-reduce:backdrop-blur-none",
          )}
        >
          <div className="min-w-0 space-y-1">
            <Breadcrumbs />
            <DeploymentStatusStrip />
            <div className="text-[11px] text-rx-muted">
              <span className="font-medium text-rx-ink">ReserveX</span>
              {institutionalMode
                ? " · Swap, pools, router y arbitraje wallet-to-contract (sin custodia)."
                : " · Conectá wallet y operá contra contratos públicos."}
            </div>
          </div>
          <div className="shrink-0 [&_*]:text-rx-ink">
            <ConnectButton chainStatus="icon" showBalance={false} />
          </div>
        </header>
        <main className={cn("flex-1 pb-24 lg:pb-8", density === "compact" ? "px-4 py-4 lg:px-8" : "px-6 py-6 lg:px-10")}>{children}</main>
        {showOmniFooter && (
          <footer className="hidden border-t border-rx-line bg-rx-surface/80 px-4 py-2 text-[11px] text-rx-muted lg:block">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <span>Navegación</span>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <Link href="/" className="text-rx-accent hover:underline">
                  Portada
                </Link>
                <Link href="/app/mapa" className="hover:text-rx-ink hover:underline">
                  Mapa
                </Link>
                <Link href="/enterprise" className="hover:text-rx-ink hover:underline">
                  API empresa
                </Link>
                <Link href="/admin/login" className="hover:text-rx-ink hover:underline">
                  Admin
                </Link>
                <Link href="/docs" className="hover:text-rx-ink hover:underline">
                  Docs
                </Link>
                <Link href="/chain/status" className="hover:text-rx-ink hover:underline">
                  Estado vivo
                </Link>
              </div>
            </div>
          </footer>
        )}
      </div>

      <nav
        className={cn(
          "fixed bottom-0 left-0 right-0 z-40 flex overflow-x-auto border-t border-white/[0.07] bg-[var(--rx-canvas)]/92 px-1 py-1.5 backdrop-blur-md lg:hidden",
        )}
      >
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const active = navItemActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-[4.25rem] flex-1 flex-col items-center gap-0.5 rounded-lg border py-2 text-[10px] transition-colors",
                active ? "rx-tab-active" : "rx-tab-idle border-transparent",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.labelShort}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
