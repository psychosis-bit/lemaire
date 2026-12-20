/* ------------------------------------------------------------------ */
/* SortBar                                                            */
/* ------------------------------------------------------------------ */
/* Sorting control for the catalog listing.                           */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";
import {
  CATALOG_SORT_OPTIONS,
  catalogSortLabel,
} from "../lib/catalog";

interface SortBarProps {
  sort: string;
  onChange: (next: string) => void;
}

export function SortBar({ sort, onChange }: SortBarProps): React.ReactNode {
  return (
    <div className="flex items-end gap-3 sm:flex-row sm:justify-end">
      <span className="text-ink-muted text-sm font-medium">Sort by</span>
      <select
        value={sort}
        onChange={(event) => onChange(event.currentTarget.value)}
        className={cn(
          "appearance-none border border-hairline bg-transparent pl-4 pr-8 text-xs font-medium tracking-wider uppercase transition-colors",
          "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-deep",
        )}
      >
        {CATALOG_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {catalogSortLabel(option.value)}
          </option>
        ))}
      </select>
    </div>
  );
}
