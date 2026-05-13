import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "focus:ring-ring inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-cyan-500/30 bg-cyan-500/10 text-cyan-200",
        secondary: "border-white/10 bg-white/5 text-slate-200",
        riskA: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
        riskB: "border-sky-500/30 bg-sky-500/10 text-sky-200",
        riskC: "border-amber-500/30 bg-amber-500/10 text-amber-200",
        riskD: "border-orange-500/30 bg-orange-500/10 text-orange-200",
        riskX: "border-rose-500/30 bg-rose-500/10 text-rose-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
