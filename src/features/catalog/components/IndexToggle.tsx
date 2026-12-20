/* ------------------------------------------------------------------ */
/* IndexToggle                                                        */
/* ------------------------------------------------------------------ */
/* Layout toggle: editorial grid or compact index.                    */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";

export type ProductLayout = "grid" | "index";

interface IndexToggleProps {
  layout: ProductLayout;
  onChange: (layout: ProductLayout) => void;
}

const LAYOUTS: { value: ProductLayout; label: string }[] = [
  { value: "grid", label: "Grid" },
  { value: "index", label: "Index" },
];

export function IndexToggle({
  layout,
  onChange,
}: IndexToggleProps): React.ReactNode {
  return (
    <div
      role="radiogroup"
      aria-label="Layout"
      className="inline-flex items-center border border-hairline bg-ground-chalk rounded-none"
    >
      {LAYOUTS.map((item) => {
        const isActive = layout === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={item.label}
            onClick={() => onChange(item.value)}
            className={cn(
              "flex-shrink-0 px-4 py-2 text-xs font-medium transition-colors",
              isActive
                ? "bg-ground-paper text-ink-deep shadow-sm"
                : "text-ink-muted hover:text-ink-deep",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
