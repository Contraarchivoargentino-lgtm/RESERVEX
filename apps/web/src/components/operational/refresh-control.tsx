"use client";

import { useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export function RefreshControl({
  onRefresh,
  loading,
  label = "Actualizar",
  autoRefreshEnabled,
  onAutoRefreshChange,
  autoRefreshIntervalMs = 30_000,
  /** Pausa intervalos cuando el documento no está visible (pestaña en segundo plano). */
  pauseWhenDocumentHidden = true,
}: {
  onRefresh: () => void;
  loading?: boolean;
  label?: string;
  autoRefreshEnabled?: boolean;
  onAutoRefreshChange?: (enabled: boolean) => void;
  autoRefreshIntervalMs?: number;
  pauseWhenDocumentHidden?: boolean;
}) {
  const stableRefresh = useCallback(() => onRefresh(), [onRefresh]);

  useEffect(() => {
    if (!autoRefreshEnabled || !autoRefreshIntervalMs || autoRefreshIntervalMs < 1000) return;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      if (pauseWhenDocumentHidden && typeof document !== "undefined" && document.hidden) return;
      stableRefresh();
    };

    const id = setInterval(tick, autoRefreshIntervalMs);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [autoRefreshEnabled, autoRefreshIntervalMs, pauseWhenDocumentHidden, stableRefresh]);

  const button = (
    <Button type="button" variant="outline" size="sm" onClick={stableRefresh} disabled={loading}>
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
      <span className={loading ? "ml-1" : ""}>{label}</span>
    </Button>
  );

  if (!onAutoRefreshChange) return button;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {button}
      <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-rx-muted">
        <input
          type="checkbox"
          className="rounded border-rx-line"
          checked={Boolean(autoRefreshEnabled)}
          onChange={(e) => onAutoRefreshChange(e.target.checked)}
        />
        Auto
      </label>
    </div>
  );
}
