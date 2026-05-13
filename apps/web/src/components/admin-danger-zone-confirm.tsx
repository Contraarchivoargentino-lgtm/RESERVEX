"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  phrase: string;
  description: string;
  onConfirm: () => void;
  confirmLabel?: string;
};

/**
 * Doble confirmación para acciones admin destructivas.
 * El usuario debe escribir `phrase` exactamente (p. ej. el símbolo del token o "CONFIRMAR").
 */
export function AdminDangerZoneConfirm({ phrase, description, onConfirm, confirmLabel = "Ejecutar acción" }: Props) {
  const [value, setValue] = useState("");
  const ok = value.trim() === phrase.trim();

  return (
    <div className="space-y-3 rounded-lg border border-red-700/40 bg-red-950/25 p-4">
      <p className="text-sm text-red-100/95">{description}</p>
      <p className="text-xs text-red-200/80">
        Escribí exactamente <code className="rounded bg-black/30 px-1">{phrase}</code> para habilitar el botón.
      </p>
      <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder={phrase} className="font-mono text-sm" />
      <Button type="button" variant="destructive" disabled={!ok} onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </div>
  );
}
