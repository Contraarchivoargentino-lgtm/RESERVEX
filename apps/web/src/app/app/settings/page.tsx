"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useSettingsStore, type ThemePreset, type Density, type NumberLocale } from "@/lib/store/settings-store";
import { SettingsEnvironmentCard } from "@/components/settings-environment-card";
import { SystemHealthPanel } from "@/components/operational/system-health-panel";

const THEMES: { id: ThemePreset; label: string; hint: string }[] = [
  { id: "sovereign", label: "Institucional (cyan)", hint: "Acentos cyan/turquesa — referencia tipo infra financiera seria." },
  { id: "ledger", label: "Mayor contable", hint: "Verde terminal — legibilidad tipo libro mayor." },
  { id: "aurora", label: "Observatorio", hint: "Azul hielo — foco en datos y señales." },
];

export default function SettingsPage() {
  const {
    slippageBps,
    setSlippageBps,
    themePreset,
    setThemePreset,
    density,
    setDensity,
    institutionalMode,
    setInstitutionalMode,
    extendedNav,
    setExtendedNav,
    showOmniFooter,
    setShowOmniFooter,
    numberLocale,
    setNumberLocale,
    resetUiDefaults,
  } = useSettingsStore();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-1">
        <h1 className="rx-heading-serif text-2xl font-semibold text-rx-ink">Central de configuración</h1>
        <p className="text-sm text-rx-muted">
          Parámetros de interfaz persistidos en este navegador. No afectan contratos ni política monetaria real: es ergonomía operativa para el
          operador.
        </p>
      </header>

      <SystemHealthPanel />

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle>Tema institucional</CardTitle>
          <CardDescription>Paletas soberanas; también sincroniza el acento de la wallet (RainbowKit).</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setThemePreset(t.id)}
              className={`rounded-lg border px-3 py-3 text-left text-sm transition-colors ${
                themePreset === t.id
                  ? "border-rx-accent bg-rx-accentDim/40 text-rx-ink"
                  : "border-rx-line text-rx-muted hover:border-rx-accent/40 hover:text-rx-ink"
              }`}
            >
              <div className="font-medium text-rx-ink">{t.label}</div>
              <div className="mt-1 text-xs opacity-90">{t.hint}</div>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle>Densidad y formato</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["comfortable", "compact"] as Density[]).map((d) => (
              <Button key={d} type="button" variant={density === d ? "default" : "outline"} size="sm" onClick={() => setDensity(d)}>
                {d === "comfortable" ? "Cómoda" : "Compacta"}
              </Button>
            ))}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-rx-muted">Locale numérico (próximos formateos)</label>
            <div className="flex flex-wrap gap-2">
              {(["es-AR", "en-US"] as NumberLocale[]).map((loc) => (
                <Button key={loc} type="button" variant={numberLocale === loc ? "default" : "outline"} size="sm" onClick={() => setNumberLocale(loc)}>
                  {loc}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle>Operación</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-rx-muted">Slippage por defecto (basis points)</label>
            <Input
              type="number"
              className="max-w-xs border-rx-line bg-rx-elevated"
              value={slippageBps}
              onChange={(e) => setSlippageBps(Number(e.target.value))}
            />
            <p className="mt-1 text-xs text-rx-muted">100 bps = 1 %. Se aplica en la facilidad de canje.</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle>Navegación</CardTitle>
          <CardDescription>Control fino del molde DeFi genérico versus experiencia “órgano de reservas”.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-rx-line px-3 py-2">
            <input type="checkbox" checked={institutionalMode} onChange={(e) => setInstitutionalMode(e.target.checked)} className="rounded border-rx-line" />
            <span className="text-rx-ink">Modo institucional (copy y etiquetas extendidas)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-rx-line px-3 py-2">
            <input type="checkbox" checked={extendedNav} onChange={(e) => setExtendedNav(e.target.checked)} className="rounded border-rx-line" />
            <span className="text-rx-ink">Preferencias legacy (nav extendida) — hoy la barra principal ya incluye Protocolo</span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-rx-line px-3 py-2">
            <input type="checkbox" checked={showOmniFooter} onChange={(e) => setShowOmniFooter(e.target.checked)} className="rounded border-rx-line" />
            <span className="text-rx-ink">Pie de egreso rápido (enlaces a portada, mapa, docs, config)</span>
          </label>
        </CardContent>
      </Card>

      <SettingsEnvironmentCard />

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle>Exploradores en cadena</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-rx-muted">
          Variables de entorno: <code className="text-rx-accent">NEXT_PUBLIC_ETHERSCAN_URL</code>,{" "}
          <code className="text-rx-accent">NEXT_PUBLIC_BASESCAN_URL</code> para enlaces segregados por red.
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="button" variant="outline" onClick={resetUiDefaults}>
          Restaurar valores de fábrica
        </Button>
      </div>
    </div>
  );
}
