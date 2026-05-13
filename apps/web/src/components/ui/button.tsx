import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "rx-focus-ring ring-offset-background focus-visible:ring-ring inline-flex items-center justify-center rounded-lg text-sm font-medium transition-[color,background-color,box-shadow,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 motion-safe:active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-rx-accent text-rx-canvas shadow-rx-glow-sm hover:brightness-110 motion-safe:hover:shadow-rx-glow-sm motion-safe:hover:brightness-110",
        outline: "border border-rx-accent/45 bg-transparent text-rx-ink shadow-none hover:bg-rx-accentDim/50",
        ghost: "text-rx-ink shadow-none hover:bg-rx-accentDim/35",
        destructive: "bg-rose-600 text-white shadow-md hover:bg-rose-500",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
  <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
));
Button.displayName = "Button";

export { Button, buttonVariants };
