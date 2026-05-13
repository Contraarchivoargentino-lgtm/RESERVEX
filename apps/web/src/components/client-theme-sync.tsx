"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@/lib/store/settings-store";

/** Sincroniza atributos del documento con la configuración persistida (evita FOUC parcial tras hidratar). */
export function ClientThemeSync() {
  const themePreset = useSettingsStore((s) => s.themePreset);
  const density = useSettingsStore((s) => s.density);

  useEffect(() => {
    document.documentElement.dataset.theme = themePreset;
    document.documentElement.dataset.density = density;
  }, [themePreset, density]);

  return null;
}
