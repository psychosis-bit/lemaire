import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[9px] font-medium uppercase tracking-[0.2em] leading-none transition-colors",
  {
    variants: {
      variant: {
        default: "border-hairline bg-ground-chalk text-ink",
        subtle: "border-hairline-soft bg-transparent text-ink-muted",
        accent: "border-accent/50 bg-accent-faint text-accent",
        outline: "border-hairline bg-transparent text-ink",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({
  className,
  variant,
  ...props
}: BadgeProps): React.ReactNode {
  return (
    <span
      className={cn(badgeVariants({ variant, className }))}
      {...props}
    />
  );
}
