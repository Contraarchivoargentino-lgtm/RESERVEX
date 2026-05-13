"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type KeyRow = { id: string; label: string; keyPreview: string; plan: string };

export default function AdminApiKeysPage() {
  const [keys, setKeys] = useState<KeyRow[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/api-keys");
    if (res.ok) {
      const data = await res.json();
      setKeys(data.keys ?? []);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function createKey(plan: "free" | "pro" | "enterprise" | "market_maker") {
    setLoading(true);
    setLast(null);
    const res = await fetch("/api/admin/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setLast(data.key as string);
      await refresh();
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">API keys (mock)</h1>
        <p className="text-sm text-rx-muted">Emisión simulada; almacenamiento en memoria del servidor.</p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Nueva clave</CardTitle>
          <CardDescription>Elegí plan para rate limit simulado.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {(["free", "pro", "enterprise", "market_maker"] as const).map((p) => (
            <Button key={p} size="sm" variant="outline" disabled={loading} type="button" onClick={() => createKey(p)}>
              {p}
            </Button>
          ))}
        </CardContent>
      </Card>
      {last ? (
        <Card className="border-rx-accent/40 bg-rx-accentDim/20">
          <CardHeader>
            <CardTitle className="text-sm text-rx-ink">Clave recién emitida (copiá ahora)</CardTitle>
          </CardHeader>
          <CardContent className="break-all font-mono text-xs text-rx-ink">{last}</CardContent>
        </Card>
      ) : null}
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Activas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-rx-muted">
          {keys.length === 0 ? <p>Sin claves.</p> : keys.map((k) => <div key={k.id}>{k.plan}: {k.keyPreview}</div>)}
        </CardContent>
      </Card>
    </div>
  );
}
