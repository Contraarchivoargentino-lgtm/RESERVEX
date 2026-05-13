"use client";

import { useMemo, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type Log = { id: string; action: string; detail: string; at: string };

const AUDIT_PAGE_SIZE = 40;

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetch("/api/admin/audit-logs?limit=200")
      .then((r) => r.json())
      .then((d) => setLogs(d.logs ?? []));
  }, []);

  const pageCount = Math.max(1, Math.ceil(logs.length / AUDIT_PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const slice = useMemo(
    () => logs.slice(safePage * AUDIT_PAGE_SIZE, safePage * AUDIT_PAGE_SIZE + AUDIT_PAGE_SIZE),
    [logs, safePage],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Audit log</h1>
        <p className="text-sm text-rx-muted">Acciones admin y eventos críticos (memoria del proceso).</p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Entradas</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto font-mono text-xs">
          <table className="w-full min-w-[480px] text-left">
            <thead className="text-rx-accent">
              <tr>
                <th className="py-2 pr-2">UTC</th>
                <th className="py-2 pr-2">Acción</th>
                <th className="py-2">Detalle</th>
              </tr>
            </thead>
            <tbody className="text-rx-muted">
              {slice.map((l) => (
                <tr key={l.id} className="border-t border-rx-line">
                  <td className="py-2 pr-2 align-top text-rx-ink">{l.at}</td>
                  <td className="py-2 pr-2 align-top text-rx-ink">{l.action}</td>
                  <td className="py-2 align-top">{l.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length > AUDIT_PAGE_SIZE ? (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 text-[11px] text-rx-muted">
              <span>
                Página {safePage + 1} de {pageCount} · {logs.length} entradas
              </span>
              <Button type="button" size="sm" variant="outline" disabled={safePage <= 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                Anterior
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={safePage >= pageCount - 1}
                onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              >
                Siguiente
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
