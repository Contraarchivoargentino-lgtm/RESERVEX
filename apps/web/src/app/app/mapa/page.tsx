import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  Building2,
  GitBranch,
  Landmark,
  LineChart,
  Map as MapIcon,
  Repeat2,
  Settings,
  ShieldAlert,
  Droplets,
  PlusCircle,
  MinusCircle,
  Blocks,
  Home,
  Wallet,
  History,
  Server,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const ROUTES: { href: string; title: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { href: "/app/dashboard", title: "Tablero maestro", desc: "Resumen operativo y accesos rápidos.", icon: LayoutDashboard },
  { href: "/app/mapa", title: "Mapa de navegación", desc: "Índice de rutas.", icon: MapIcon },
  { href: "/app/swap", title: "ReserveX Swap", desc: "Intercambio peer-to-contract.", icon: Repeat2 },
  { href: "/app/pools", title: "ReserveX Pools", desc: "Inventario de pares y riesgo.", icon: Droplets },
  { href: "/app/portfolio", title: "Portfolio / posiciones", desc: "Wallet y LP.", icon: Wallet },
  { href: "/app/history", title: "Historial de transacciones", desc: "Operaciones locales / indexer.", icon: History },
  { href: "/app/liquidity/add", title: "Agregar liquidez", desc: "Aportar a un pool.", icon: PlusCircle },
  { href: "/app/liquidity/remove", title: "Retirar liquidez", desc: "Reducir posición.", icon: MinusCircle },
  { href: "/app/arbitrage", title: "ReserveX Arb", desc: "Oportunidades (MVP).", icon: GitBranch },
  { href: "/app/analytics", title: "ReserveX Analytics", desc: "Métricas.", icon: LineChart },
  { href: "/enterprise", title: "ReserveX API", desc: "Área empresa e integradores.", icon: Building2 },
  { href: "/app/treasury", title: "ReserveX Treasury", desc: "Buckets y comisiones.", icon: Landmark },
  { href: "/app/risk", title: "ReserveX Risk", desc: "Política y límites.", icon: ShieldAlert },
  { href: "/app/risk-warnings", title: "Advertencias de riesgo", desc: "Banderas rápidas.", icon: ShieldAlert },
  { href: "/app/chain", title: "Cadena / despliegue", desc: "Red y protocolo.", icon: Blocks },
  { href: "/app/docs", title: "Documentación", desc: "Referencias.", icon: BookOpen },
  { href: "/app/settings", title: "Configuración UI", desc: "Tema y slippage.", icon: Settings },
  { href: "/admin/login", title: "Admin protocolo", desc: "Panel interno MVP (testnet).", icon: Server },
  { href: "/", title: "Portada pública", desc: "Landing.", icon: Home },
];

export default function MapaPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-2">
        <h1 className="rx-heading-serif text-3xl font-semibold text-rx-ink">Mapa de navegación</h1>
        <p className="max-w-2xl text-sm text-rx-muted">
          Acceso omnidireccional: cada módulo enlazado explícitamente, incluida la salida a la portada pública. La consola no encierra al operador:
          el mapa es el índice soberano de rutas.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {ROUTES.map((r) => {
          const Icon = r.icon;
          return (
            <Link key={r.href} href={r.href} className="group block">
              <Card className="h-full border-rx-line bg-rx-surface/50 transition-colors hover:border-rx-accent/35 hover:bg-rx-accentDim/30">
                <CardHeader className="flex flex-row items-start gap-3 space-y-0">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-rx-accent" />
                  <div>
                    <CardTitle className="text-base text-rx-ink group-hover:text-rx-accent">{r.title}</CardTitle>
                    <CardDescription className="text-rx-muted">{r.desc}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <span className="font-mono text-xs text-rx-muted">{r.href}</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
