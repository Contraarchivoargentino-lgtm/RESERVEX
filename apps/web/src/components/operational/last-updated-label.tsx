"use client";

export function LastUpdatedLabel({ iso }: { iso: string | undefined }) {
  if (!iso) return <span className="text-[10px] text-rx-muted">Sin marca temporal</span>;
  return <span className="text-[10px] text-rx-muted">Actualizado: {new Date(iso).toLocaleString()}</span>;
}
