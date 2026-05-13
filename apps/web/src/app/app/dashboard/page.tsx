import Link from "next/link";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardMetrics } from "@/components/dashboard-metrics";
import { SystemHealthPanel } from "@/components/operational/system-health-panel";
import { Map } from "lucide-react";

const DashboardOperationalPanels = dynamic(
  () => import("@/components/dashboard-operational-panels").then((m) => m.DashboardOperationalPanels),
  {
    loading: () => (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-xl border border-rx-line/40 bg-rx-line/10" />
        <div className="h-72 animate-pulse rounded-xl border border-rx-line/40 bg-rx-line/10" />
      </div>
    ),
  },
);

const ACTION_LINKS: { href: string; label: string; variant?: "default" | "outline" | "ghost" }[] = [
  { href: "/app/swap", label: "Swap" },
  { href: "/app/pools", label: "Pools", variant: "outline" },
  { href: "/app/liquidity", label: "Liquidez", variant: "outline" },
  { href: "/app/lp-cockpit", label: "LP Cockpit", variant: "outline" },
  { href: "/app/arbitrage", label: "Arbitraje", variant: "outline" },
  { href: "/app/treasury", label: "Treasury", variant: "outline" },
  { href: "/app/risk", label: "Risk", variant: "outline" },
  { href: "/chain/status", label: "Chain status", variant: "outline" },
  { href: "/enterprise", label: "Enterprise API", variant: "outline" },
  { href: "/admin/login", label: "Admin", variant: "outline" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <h1 className="rx-heading-serif text-2xl font-semibold text-rx-ink md:text-3xl">Tablero maestro</h1>
        <p className="max-w-3xl text-sm text-rx-muted">
          Vista de sala de operaciones para la infraestructura ReserveX. Los saldos viven en contratos públicos y en wallets conectadas; este
          panel no custodia fondos — prioriza lecturas verificables y estado del sistema.
        </p>
        <SystemHealthPanel />
      </header>

      <DashboardMetrics />

      <DashboardOperationalPanels />

      <Card className="border-rx-line bg-rx-surface/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Map className="h-4 w-4 text-rx-accent" />
            Acciones rápidas
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {ACTION_LINKS.map((a) => (
            <Link key={a.href} href={a.href}>
              <Button variant={a.variant ?? "default"} size="sm">
                {a.label}
              </Button>
            </Link>
          ))}
          <Link href="/app/terminal">
            <Button variant="ghost" size="sm">
              Terminal
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card className="border-rx-line bg-rx-surface/40">
        <CardHeader>
          <CardTitle className="text-base">Omninavegación</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-rx-muted">
          <p className="mb-3">Mapa de rutas, migas de pan y documentación pública.</p>
          <Link href="/app/mapa" className="font-medium text-rx-accent hover:underline">
            Abrir mapa de navegación →
          </Link>
          <span className="mx-2 text-rx-line">·</span>
          <Link href="/docs" className="font-medium text-rx-accent hover:underline">
            Docs
          </Link>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link href="/app/swap">
          <Button>Facilidad de canje</Button>
        </Link>
        <Link href="/app/pools">
          <Button variant="outline">Mercados (pools)</Button>
        </Link>
        <Link href="/">
          <Button variant="ghost" className="text-rx-muted">
            Portada pública
          </Button>
        </Link>
      </div>
    </div>
  );
}
