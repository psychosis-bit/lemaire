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
      className="inline-flex items-center rounded-full border border-hairline bg-ground-chalk p-1"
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
              "flex-shrink-0 rounded-full px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300",
              isActive
                ? "bg-ivory text-noir"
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
