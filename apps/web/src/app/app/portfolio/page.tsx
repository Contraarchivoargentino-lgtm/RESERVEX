"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MOCK_TOKENS } from "@/lib/mock-data";
import { LpCockpitPanel } from "@/components/lp/lp-cockpit-panel";
import { DataSourceBadge } from "@/components/data-source-badge";

export default function PortfolioPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Portfolio</h1>
        <p className="text-sm text-rx-muted">
          Vista general de referencia. Las posiciones LP on-chain están centralizadas en el{" "}
          <Link href="/app/lp-cockpit" className="text-rx-accent hover:underline">
            LP Cockpit
          </Link>
          .
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <DataSourceBadge kind="onchain" title="LP: balances en contrato pool" />
          <DataSourceBadge kind="api" title="Mock tokens tabla: datos de demo locales" />
        </div>
      </div>

      <LpCockpitPanel showWalletCard={false} />

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Tokens de referencia (demo)</CardTitle>
          <CardDescription>No confundir con saldos wallet: metadata para pruebas de UI.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-rx-accent">
              <tr>
                <th className="py-2">Símbolo</th>
                <th className="py-2">Categoría</th>
                <th className="py-2">Decimales</th>
              </tr>
            </thead>
            <tbody className="text-rx-muted">
              {MOCK_TOKENS.slice(0, 4).map((t) => (
                <tr key={t.symbol} className="border-t border-rx-line">
                  <td className="py-2 font-mono text-rx-ink">{t.symbol}</td>
                  <td className="py-2">{t.category}</td>
                  <td className="py-2">{t.decimals}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link href="/app/lp-cockpit">
          <Button>LP Cockpit</Button>
        </Link>
        <Link href="/app/swap">
          <Button variant="outline">Swap</Button>
        </Link>
        <Link href="/app/liquidity">
          <Button variant="outline">Liquidez</Button>
        </Link>
        <Link href="/app/history">
          <Button variant="ghost">Historial</Button>
        </Link>
      </div>
    </div>
  );
}
