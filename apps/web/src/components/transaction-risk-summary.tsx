"use client";

type Props = {
  lines: string[];
  title?: string;
};

/** Resumen legible de riesgos antes de enviar una tx on-chain. */
export function TransactionRiskSummary({ lines, title = "Resumen de riesgo (tx)" }: Props) {
  if (!lines.length) return null;
  return (
    <div className="rounded-md border border-rx-line bg-rx-elevated/50 px-3 py-2 text-xs text-rx-muted">
      <p className="mb-1 font-medium text-rx-fg">{title}</p>
      <ul className="list-inside list-disc space-y-0.5">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  );
}
