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
    <label className="flex items-center gap-3">
      <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-muted">
        Sort
      </span>
      <span className="relative inline-flex items-center">
        <select
          aria-label="Sort products"
          value={sort}
          onChange={(event) => onChange(event.currentTarget.value)}
          className={cn(
            "h-10 appearance-none border-0 border-b border-hairline bg-transparent pl-0 pr-7 text-xs font-medium tracking-[0.04em] text-ink-deep transition-colors hover:border-ink-faint focus:border-accent focus:outline-none focus-visible:outline-none",
          )}
        >
          {CATALOG_SORT_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-ground-paper text-ink-deep"
            >
              {catalogSortLabel(option.value)}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-[9px] text-ink-muted"
        >
          ▾
        </span>
      </span>
    </label>
  );
}
