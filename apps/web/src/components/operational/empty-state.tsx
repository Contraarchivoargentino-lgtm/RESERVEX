import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  children,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-rx-line bg-rx-surface/30 px-6 py-10 text-center",
        className,
      )}
    >
      <p className="text-sm font-medium text-rx-ink">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-xs text-rx-muted">{children}</div> : null}
    </div>
  );
}
