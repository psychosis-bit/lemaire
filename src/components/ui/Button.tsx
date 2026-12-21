import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 rounded-full font-medium uppercase tracking-[0.2em] transition-all duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ground-paper disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap",
  {
    variants: {
      variant: {
        default:
          "bg-ink-deep text-ground-paper hover:bg-accent hover:text-noir",
        chalk:
          "border border-hairline bg-ground-chalk text-ink-deep hover:border-ink-deep",
        outline:
          "border border-hairline bg-transparent text-ink-deep hover:border-ink-deep hover:bg-ink-deep hover:text-ground-paper",
        ghost:
          "text-ink-muted hover:text-ink-deep",
        accent:
          "bg-accent text-noir hover:bg-accent-hover",
      },
      size: {
        default: "h-11 px-6 text-[10px]",
        sm: "h-9 px-4 text-[9px] tracking-[0.18em]",
        lg: "h-13 px-8 text-[11px]",
        icon: "h-10 w-10 p-0 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps): React.ReactNode {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
