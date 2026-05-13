import { cn } from "@/lib/utils";

export function ErrorState({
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
        "rounded-2xl border border-red-500/25 bg-red-500/[0.06] px-6 py-8 text-center",
        className,
      )}
    >
      <p className="text-sm font-medium text-red-100">{title}</p>
      {children ? <div className="mx-auto mt-2 max-w-md text-xs text-red-100/80">{children}</div> : null}
    </div>
  );
}
