"use client";

import Link from "next/link";
import { ArrowRight, Blocks, LineChart, Shield, Sparkles, Building2, BookOpen, LayoutDashboard, Droplets } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LandingWeb3Bar } from "@/components/landing/landing-web3-bar";
import { cn } from "@/lib/utils";

const QUICK = [
  { href: "/app/dashboard", label: "Consola", icon: LayoutDashboard },
  { href: "/app/pools", label: "Pools", icon: Droplets },
  { href: "/chain/dashboard", label: "Chain", icon: Blocks },
  { href: "/docs", label: "Docs", icon: BookOpen },
  { href: "/enterprise", label: "API", icon: Building2 },
];

const FEATURES = [
  {
    icon: Shield,
    title: "No custodia",
    body: "DEX y router wallet-to-contract; sin saldos internos ReserveX.",
  },
  {
    icon: LineChart,
    title: "Stablecoins y arbitraje",
    body: "Pools tipo Curve, motor de rutas y arbitraje (MVP).",
  },
  {
    icon: Building2,
    title: "API empresarial",
    body: "Cotizaciones, rutas y calldata para integradores.",
  },
  {
    icon: Blocks,
    title: "ReserveX L2",
    body: "Appchain CDK: conectá y operá en la red que levantamos para el protocolo.",
  },
];

export function LandingPageClient() {
  return (
    <div className="relative isolate min-h-[100dvh] overflow-hidden">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[var(--rx-canvas)]/80 backdrop-blur-md backdrop-saturate-150">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="group flex min-w-0 items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/90 to-violet-500/80 text-[0.65rem] font-black uppercase tracking-tighter text-[#041018] shadow-[0_0_24px_-4px_rgba(34,211,238,0.65)] ring-1 ring-white/20 transition group-hover:shadow-[0_0_32px_-2px_rgba(167,139,250,0.45)]">
              RX
            </span>
            <div className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold tracking-tight text-rx-ink">ReserveX</span>
              <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-cyan-300/80">Protocol .io</span>
            </div>
          </Link>
          <nav className="hidden items-center gap-0.5 md:flex">
            {[
              { href: "/app/pools", label: "Pools" },
              { href: "/enterprise", label: "API" },
              { href: "/chain/dashboard", label: "Chain" },
              { href: "/docs", label: "Docs" },
            ].map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="rounded-lg px-3 py-2 text-xs font-medium text-rx-muted transition-colors duration-150 hover:bg-white/5 hover:text-cyan-100"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 pb-20 pt-8 sm:pb-24 sm:pt-10">
        {/* Accesos rápidos — sensación «app shell» rápida */}
        <div className="mb-10 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {QUICK.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="rx-card-hover flex shrink-0 snap-start items-center gap-2 rounded-full border border-white/10 bg-gradient-to-b from-white/[0.06] to-transparent px-4 py-2 text-xs font-medium text-rx-ink shadow-sm shadow-black/20"
            >
              <Icon className="h-3.5 w-3.5 text-cyan-300" />
              {label}
            </Link>
          ))}
        </div>

        <section className="mb-14 grid gap-10 lg:mb-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch lg:gap-10">
          <div className="flex flex-col justify-center space-y-6 sm:space-y-8">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200/95">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" /> Liquidez on-chain
            </div>
            <h1 className="rx-heading-serif text-balance text-3xl font-semibold leading-[1.1] tracking-tight text-rx-ink sm:text-5xl lg:text-[3.25rem] lg:leading-[1.05]">
              <span className="rx-gradient-text">ReserveX</span>
              <span className="mt-1 block text-rx-ink sm:mt-0">Infra de mercados para el siguiente ciclo web3.</span>
            </h1>
            <p className="max-w-xl text-pretty text-base leading-relaxed text-rx-muted sm:text-lg">
              Swap, pools, routing y arbitraje sin custodia. L2 nativa, oscuro y legible — flujo pensado para operar sin fricción.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/app/dashboard"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "gap-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-[#041018] shadow-lg shadow-cyan-500/25 transition-[filter,transform] duration-150 hover:from-cyan-400 hover:to-teal-400 motion-safe:active:scale-[0.99]",
                )}
              >
                Lanzar consola <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/app/docs"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "border-white/15 bg-black/20 transition-colors duration-150",
                )}
              >
                <BookOpen className="mr-2 h-4 w-4" />
                Docs
              </Link>
            </div>
          </div>

          <div className="rx-landing-hero-card flex flex-col justify-center rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-transparent p-1 shadow-2xl shadow-black/50">
            <div className="flex min-h-0 flex-1 flex-col justify-center rounded-[1.35rem] bg-[var(--rx-navy)]/45 p-4 sm:p-6">
              <LandingWeb3Bar />
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-300/80">Capa</p>
                  <p className="mt-1 text-sm font-medium text-rx-ink">L2 + contratos</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-300/80">Modo</p>
                  <p className="mt-1 text-sm font-medium text-rx-ink">Wallet-first</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-14 grid gap-4 sm:grid-cols-2 lg:mb-16 lg:grid-cols-4 lg:gap-5">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rx-card-hover group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-5 transition-[transform,box-shadow] duration-150"
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-transparent to-violet-500/0 opacity-0 transition-opacity duration-200 group-hover:from-cyan-500/10 group-hover:to-violet-500/10 group-hover:opacity-100" />
                <Icon className="relative mb-3 h-8 w-8 text-cyan-300" />
                <h2 className="relative text-base font-semibold text-rx-ink">{f.title}</h2>
                <p className="relative mt-2 text-sm leading-relaxed text-rx-muted">{f.body}</p>
              </div>
            );
          })}
        </section>

        <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.06] via-transparent to-violet-500/[0.04] p-6 sm:p-8">
          <h2 className="rx-heading-serif text-2xl font-semibold text-rx-ink sm:text-3xl">Operá donde construimos</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-rx-muted">
            <Link href="/chain/dashboard" className="text-cyan-300 underline-offset-2 hover:underline">
              Chain ops
            </Link>{" "}
            ·{" "}
            <Link href="/app/dashboard" className="text-cyan-300 underline-offset-2 hover:underline">
              App
            </Link>{" "}
            ·{" "}
            <Link href="/admin/login" className="text-cyan-300 underline-offset-2 hover:underline">
              Admin
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
