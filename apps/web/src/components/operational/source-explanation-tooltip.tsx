"use client";

export function SourceExplanationTooltip({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <span className="inline-flex cursor-help border-b border-dotted border-rx-muted/50" title={label}>
      {children}
    </span>
  );
}
