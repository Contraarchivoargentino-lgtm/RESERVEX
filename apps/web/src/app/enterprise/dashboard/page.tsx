"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MOCK_ENTERPRISE_USAGE, MOCK_PLANS } from "@/lib/enterprise-mock";
import { DataSourceBadge } from "@/components/data-source-badge";

export default function EnterpriseDashboardPage() {
  const [keyLabel, setKeyLabel] = useState("demo-key-••••-mvp");

  const usage = useMemo(() => MOCK_ENTERPRISE_USAGE, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Panel API</h1>
        <p className="text-sm text-rx-muted">Claves, planes y uso simulado (MVP).</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-sm">Plan</CardTitle>
            <CardDescription>{MOCK_PLANS.current}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" type="button" disabled>
              Cambiar plan (próximamente)
            </Button>
          </CardContent>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-sm">API key (mock)</CardTitle>
              <DataSourceBadge kind="future" title="Rotación simulada; claves reales en admin / PG" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <Input value={keyLabel} readOnly className="font-mono text-xs" />
            <Button size="sm" variant="outline" type="button" onClick={() => setKeyLabel(`rx_live_${Math.random().toString(36).slice(2, 10)}`)}>
              Rotar (simulado)
            </Button>
            <p className="text-[11px] text-rx-muted">
              No persiste en servidor. Integración real: <code className="font-mono">/admin/api</code> y{" "}
              <code className="font-mono">NEXT_PUBLIC_*</code> según guía.
            </p>
          </CardContent>
        </Card>
        <Card className="border-rx-line bg-rx-surface/50">
          <CardHeader>
            <CardTitle className="text-sm">Cuotas</CardTitle>
          </CardHeader>
          <CardContent className="rx-figure space-y-1 text-sm">
            <div>
              Requests (24h): {usage.requests24h} / {usage.requestsLimit}
            </div>
            <div>Volumen cotizado: {usage.quoteVolume}</div>
            <div>Volumen ejecutado (mock): {usage.execVolume}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Rutas más usadas</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-left text-sm text-rx-muted">
            <thead className="border-b border-rx-line text-xs uppercase text-rx-accent">
              <tr>
                <th className="py-2 pr-4">Endpoint</th>
                <th className="py-2 pr-4">Hits</th>
                <th className="py-2">Ejemplo</th>
              </tr>
            </thead>
            <tbody>
              {usage.topRoutes.map((r) => (
                <tr key={r.path} className="border-b border-rx-line/60">
                  <td className="py-2 pr-4 font-mono text-rx-ink">{r.path}</td>
                  <td className="py-2 pr-4">{r.hits}</td>
                  <td className="py-2 text-xs">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
