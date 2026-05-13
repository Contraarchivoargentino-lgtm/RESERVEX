import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Bot, Building2, Wallet } from "lucide-react";

export default function EnterpriseLandingPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-10">
      <header className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rx-accent">ReserveX — API empresarial</p>
        <h1 className="rx-heading-serif text-3xl font-semibold leading-tight text-rx-ink md:text-4xl">
          ReserveX API permite cotizar, enrutar y construir transacciones no custodiales para swaps y arbitraje entre stablecoins y futuros activos
          fiat-tokenizados.
        </h1>
        <p className="max-w-3xl text-sm text-rx-muted">
          Integraciones para wallets, bots, arbitrajistas, fintechs y tesorerías. La API devuelve cotizaciones y calldata: usted firma desde su propia wallet
          o smart account. Sin custodia de fondos en ReserveX.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/enterprise/dashboard">
            <Button className="gap-2">
              Panel API <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/enterprise/docs">
            <Button variant="outline">Documentación</Button>
          </Link>
          <Link href="/app/dashboard">
            <Button variant="ghost">App usuario</Button>
          </Link>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <Wallet className="mb-2 h-7 w-7 text-rx-accent" />
            <CardTitle className="text-base">Wallets y dApps</CardTitle>
            <CardDescription className="text-xs">Cotizaciones y rutas para integrar swap en productos con custodia propia de firmas.</CardDescription>
          </CardHeader>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <Bot className="mb-2 h-7 w-7 text-rx-accent" />
            <CardTitle className="text-base">Bots y arbitraje</CardTitle>
            <CardDescription className="text-xs">Oportunidades internas y construcción de transacciones atómicas (MVP).</CardDescription>
          </CardHeader>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <Building2 className="mb-2 h-7 w-7 text-rx-accent" />
            <CardTitle className="text-base">Protocolos y OTC</CardTitle>
            <CardDescription className="text-xs">Endpoints estables para routing, riesgo y métricas protocolarias.</CardDescription>
          </CardHeader>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-base">Market makers</CardTitle>
            <CardDescription className="text-xs">Profundidad, spreads y rutas privadas (mock) en el panel dedicado.</CardDescription>
          </CardHeader>
        </Card>
      </section>

      <Card className="border-rx-line bg-rx-surface/40">
        <CardHeader>
          <CardTitle className="text-base">Disclaimers</CardTitle>
          <CardDescription>
            MVP en testnet/local. No hay procesamiento de fiat ni cuentas con saldo custodiado. Cumplí con las leyes aplicables a tu jurisdicción y no uses la
            infraestructura para eludir controles.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-rx-muted">
          Documentación legal y técnica: ver también{" "}
          <Link href="/app/docs" className="text-rx-accent hover:underline">
            /app/docs
          </Link>{" "}
          y la raíz del repositorio (`API.md`, `DISCLAIMER.md`).
        </CardContent>
      </Card>
    </div>
  );
}
