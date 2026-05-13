import { cn } from "@/lib/utils";

export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("rx-skeleton rx-skeleton-animate border border-rx-line/40", className ?? "h-64 w-full")}
      aria-hidden
    />
  );
}

export function MetricCardSkeleton() {
  return <div className="rx-skeleton rx-skeleton-animate h-24 rounded-lg border border-rx-line/40" aria-hidden />;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rx-skeleton rx-skeleton-animate h-9 rounded-md" />
      ))}
    </div>
  );
}

export function SwapQuoteSkeleton() {
  return <div className="rx-skeleton rx-skeleton-animate h-28 rounded-xl border border-rx-line/40" aria-hidden />;
}
