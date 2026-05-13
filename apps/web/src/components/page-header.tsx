export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="space-y-2">
      {eyebrow ? <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">{eyebrow}</p> : null}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">{title}</h1>
          {description ? <p className="mt-1 max-w-3xl text-sm text-slate-400">{description}</p> : null}
        </div>
        {children}
      </div>
    </header>
  );
}
