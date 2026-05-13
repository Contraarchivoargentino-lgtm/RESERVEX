import { memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const MetricCard = memo(function MetricCard({
  title,
  value,
  hint,
  className,
}: {
  title: string;
  value: string;
  hint?: string;
  className?: string;
}) {
  return (
    <Card className={cn("rx-card-hover border-rx-line bg-rx-surface/50", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-rx-muted">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rx-figure text-xl font-semibold text-rx-ink">{value}</div>
        {hint ? <p className="mt-1 text-xs text-rx-muted">{hint}</p> : null}
      </CardContent>
    </Card>
  );
});
