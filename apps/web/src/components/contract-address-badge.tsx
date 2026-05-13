"use client";

type Props = { address: string; label?: string };

/** Muestra dirección truncada con copia implícita vía título completo (sin exponer en logs). */
export function ContractAddressBadge({ address, label }: Props) {
  const short = address.length > 12 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-rx-line bg-rx-elevated px-2 py-0.5 font-mono text-[11px] text-rx-muted" title={address}>
      {label ? <span className="text-rx-fg/80">{label}:</span> : null}
      {short}
    </span>
  );
}
