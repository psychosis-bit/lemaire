import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-none text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-ink-deep text-ground-paper hover:bg-ink focus-visible:ring-ink-deep",
        chalk:
          "bg-ground-chalk text-ink-deep hover:bg-ground-fossil focus-visible:ring-hairline",
        outline:
          "border border-hairline bg-transparent text-ink-deep hover:bg-ground-chalk focus-visible:ring-hairline",
        ghost:
          "text-ink-muted hover:text-ink-deep hover:bg-ground-chalk focus-visible:ring-hairline",
        accent:
          "bg-accent text-ground-paper hover:bg-accent-hover focus-visible:ring-accent",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3",
        lg: "h-11 px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonProps): React.ReactNode {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
