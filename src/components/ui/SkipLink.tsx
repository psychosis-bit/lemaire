import React from "react";
import { cn } from "@/lib/cn";

export interface SkipLinkProps {
  href?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Skip-to-content link. Visually hidden until it receives keyboard focus,
 * then revealed at the top of the page for assistive-technology users.
 */
export function SkipLink({
  href = "#content",
  children = "Skip to content",
  className,
}: SkipLinkProps): React.ReactNode {
  return (
    <a
      href={href}
      className={cn(
        "skip-link z-[800] rounded-br-full bg-ivory px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-noir",
        className
      )}
    >
      {children}
    </a>
  );
}
