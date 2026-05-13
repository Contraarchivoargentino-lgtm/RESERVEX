"use client";

import { useCallback, useEffect, useState } from "react";
import { DataSourceBadge } from "@/components/data-source-badge";
import { CopyValueButton } from "@/components/operational/copy-value-button";
import { ExplorerLink } from "@/components/operational/explorer-link";
import { RefreshControl } from "@/components/operational/refresh-control";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
export type ContractEntry = { name: string; address: string };

export function ChainContractsTable({ entries }: { entries: ContractEntry[] }) {
  const [rows, setRows] = useState<
    { name: string; address: string; present: boolean | null; fail?: boolean; loading: boolean }[]
  >([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const base = entries.map((e) => ({ ...e, present: null as boolean | null, fail: false, loading: true }));
    setRows(base);
    setLoading(true);
    const next = await Promise.all(
      entries.map(async (e) => {
        try {
          const r = await fetch(`/api/contract-bytecode?address=${encodeURIComponent(e.address)}`);
          const j = (await r.json()) as { bytecodePresent?: boolean; error?: string };
          if (!r.ok) {
            return { ...e, present: null, fail: true, loading: false };
          }
          return { ...e, present: Boolean(j.bytecodePresent), fail: false, loading: false };
        } catch {
          return { ...e, present: null, fail: true, loading: false };
        }
      }),
    );
    setRows(next);
    setLoading(false);
  }, [entries]);

  useEffect(() => {
    if (!entries.length) {
      setRows([]);
      return;
    }
    void load();
  }, [entries, load]);

  if (!entries.length) {
    return (
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle>Contratos ReserveX</CardTitle>
          <CardDescription>Sin entradas en el deployment activo.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="border-rx-line bg-rx-surface/50">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Contratos ReserveX</CardTitle>
            <DataSourceBadge kind="onchain" title="Direcciones desde deployment; bytecode vía getBytecode (RPC)" />
          </div>
          <CardDescription>Direcciones del snapshot activo y verificación mínima de código en cadena.</CardDescription>
        </div>
        <RefreshControl onRefresh={() => void load()} loading={loading} label="Rechequear bytecode" />
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs text-rx-muted">
          <thead className="border-b border-rx-line text-[10px] uppercase tracking-wide text-rx-accent">
            <tr>
              <th className="py-2 pr-3">Contrato</th>
              <th className="py-2 pr-3">Dirección</th>
              <th className="py-2 pr-3">Bytecode</th>
              <th className="py-2 pr-3">Explorer</th>
              <th className="py-2 text-right">Copiar</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-b border-rx-line/60">
                <td className="py-2 pr-3 font-medium text-rx-ink">{row.name}</td>
                <td className="py-2 pr-3 font-mono text-[11px] text-rx-ink">{row.address}</td>
                <td className="py-2 pr-3">
                  {row.loading ? (
                    <span className="animate-pulse text-rx-muted">…</span>
                  ) : row.fail ? (
                    <DataSourceBadge kind="api" health="fail" title="No se pudo leer bytecode (RPC u objeto no contrato)" />
                  ) : row.present ? (
                    <DataSourceBadge kind="onchain" health="ok" />
                  ) : (
                    <DataSourceBadge kind="onchain" health="warn" title="Sin bytecode en esta dirección (EOA o red distinta)" />
                  )}
                </td>
                <td className="py-2 pr-3">
                  <ExplorerLink address={row.address} />
                </td>
                <td className="py-2 text-right">
                  <CopyValueButton value={row.address} label="" className="h-8 px-2" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
