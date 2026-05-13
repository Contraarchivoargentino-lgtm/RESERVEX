import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "ReserveX — infraestructura de activos digitales",
  description:
    "ReserveX: capa de mercados, reservas y liquidez para activos digitales. No custodial: operación wallet-to-contract con contratos verificables.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="dark" data-theme="sovereign" data-density="comfortable" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers>
          <div className="rx-app-stack relative flex min-h-[100dvh] flex-col">
            {/* Misma estética «liquida» que la home: fondo vivo, sin banners que roban altura */}
            <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden rx-global-bg-isolate" aria-hidden>
              <div className="rx-global-ambient rx-landing-aurora absolute inset-0 opacity-[0.72]" />
              <div className="rx-global-beams rx-landing-beams absolute inset-0 opacity-70" />
            </div>
            <div className="flex min-h-0 flex-1 flex-col rx-page">{children}</div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
