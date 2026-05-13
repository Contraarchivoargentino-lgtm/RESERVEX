import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/** Tema visual institucional (no custodia de fondos; estética soberana). */
export type ThemePreset = "sovereign" | "ledger" | "aurora";
export type Density = "comfortable" | "compact";
export type NumberLocale = "es-AR" | "en-US";

export type ReserveXUiConfig = {
  slippageBps: number;
  themePreset: ThemePreset;
  density: Density;
  /** Copy y densidad informativa “órgano de política / reservas”. */
  institutionalMode: boolean;
  /** Mostrar grupo de rutas avanzadas en el lateral. */
  extendedNav: boolean;
  /** Mostrar pie de retorno rápido (acceso total). */
  showOmniFooter: boolean;
  numberLocale: NumberLocale;
  setSlippageBps: (v: number) => void;
  setThemePreset: (v: ThemePreset) => void;
  setDensity: (v: Density) => void;
  setInstitutionalMode: (v: boolean) => void;
  setExtendedNav: (v: boolean) => void;
  setShowOmniFooter: (v: boolean) => void;
  setNumberLocale: (v: NumberLocale) => void;
  resetUiDefaults: () => void;
};

const defaults = {
  slippageBps: 20,
  themePreset: "sovereign" as ThemePreset,
  density: "comfortable" as Density,
  institutionalMode: true,
  extendedNav: true,
  showOmniFooter: true,
  numberLocale: "es-AR" as NumberLocale,
};

export const useSettingsStore = create<ReserveXUiConfig>()(
  persist(
    (set) => ({
      ...defaults,
      setSlippageBps: (slippageBps) => set({ slippageBps: Math.max(1, Math.min(5000, slippageBps)) }),
      setThemePreset: (themePreset) => set({ themePreset }),
      setDensity: (density) => set({ density }),
      setInstitutionalMode: (institutionalMode) => set({ institutionalMode }),
      setExtendedNav: (extendedNav) => set({ extendedNav }),
      setShowOmniFooter: (showOmniFooter) => set({ showOmniFooter }),
      setNumberLocale: (numberLocale) => set({ numberLocale }),
      resetUiDefaults: () => set({ ...defaults }),
    }),
    {
      name: "reservex-ui-config",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        slippageBps: s.slippageBps,
        themePreset: s.themePreset,
        density: s.density,
        institutionalMode: s.institutionalMode,
        extendedNav: s.extendedNav,
        showOmniFooter: s.showOmniFooter,
        numberLocale: s.numberLocale,
      }),
    },
  ),
);

export function themeAccentHex(preset: ThemePreset): string {
  switch (preset) {
    case "sovereign":
      return "#22d3ee";
    case "ledger":
      return "#34d399";
    case "aurora":
      return "#7dd3fc";
  }
}
