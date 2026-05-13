"use client";

import { useMemo, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, type State } from "wagmi";
import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { wagmiConfig } from "@/lib/wagmi-config";
import { GC_TIME, STALE } from "@/lib/query/query-config";
import { themeAccentHex } from "@/lib/store/settings-store";
import { useSettingsStore } from "@/lib/store/settings-store";
import { ClientThemeSync } from "@/components/client-theme-sync";

import "@rainbow-me/rainbowkit/styles.css";

type Props = {
  children: ReactNode;
  initialState?: State;
};

function ThemedRainbowKit({ children }: { children: ReactNode }) {
  const preset = useSettingsStore((s) => s.themePreset);
  const accent = themeAccentHex(preset);
  const theme = useMemo(
    () =>
      darkTheme({
        accentColor: accent,
        accentColorForeground: preset === "ledger" ? "#04120c" : "#050816",
        borderRadius: "small",
        fontStack: "system",
      }),
    [preset, accent],
  );

  return <RainbowKitProvider theme={theme}>{children}</RainbowKitProvider>;
}

export function Providers({ children, initialState }: Props) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: STALE.default,
            gcTime: GC_TIME.default,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <WagmiProvider config={wagmiConfig} initialState={initialState}>
      <QueryClientProvider client={queryClient}>
        <ClientThemeSync />
        <ThemedRainbowKit>{children}</ThemedRainbowKit>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
