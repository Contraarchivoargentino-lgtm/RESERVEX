"use client";

import { cn } from "@/lib/utils";

export function StaleDataWarning({
  stale,
  children,
  className,
}: {
  stale: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  if (!stale) return null;
  return (
    <div
      className={cn(
        "rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-100",
        className,
      )}
    >
      {children ?? "Los datos pueden estar desactualizados respecto al último bloque. Usá refresh."}
    </div>
  );
}
