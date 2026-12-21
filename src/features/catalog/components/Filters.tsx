/* ------------------------------------------------------------------ */
/* Filters                                                            */
/* ------------------------------------------------------------------ */
/* Multi-facet filtering: category, collection and stock status,      */
/* plus a clear action. Emits the full filter bundle on every change.  */
/* Keeps radio / switch semantics for assistive technology.           */
/* ------------------------------------------------------------------ */

import React from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";

interface FiltersValue {
  category?: string;
  collection?: string;
  inStock?: boolean;
}

interface FiltersProps {
  value: FiltersValue;
  onChange: (next: FiltersValue) => void;
  categories: string[];
  collections: string[];
}

interface ChipProps {
  label: string;
  active: boolean;
  onSelect: () => void;
}

function Chip({ label, active, onSelect }: ChipProps): React.ReactNode {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "flex-shrink-0 rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300",
        active
          ? "border-ink-deep bg-ink-deep text-ground-paper"
          : "border-hairline bg-transparent text-ink-muted hover:border-ink-faint hover:text-ink-deep",
      )}
    >
      {label}
    </button>
  );
}

function CategoryRow({
  label,
  active,
  onSelect,
}: {
  label: string;
  active: boolean;
  onSelect: () => void;
}): React.ReactNode {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "group flex w-full items-center justify-between gap-4 border-b border-hairline py-2.5 text-left text-sm transition-colors duration-300",
        active ? "text-ink-deep" : "text-ink-muted hover:text-ink-deep",
      )}
    >
      <span className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "h-1 w-1 rounded-full transition-colors",
            active ? "bg-accent" : "bg-transparent",
          )}
        />
        <span className={active ? "font-medium" : undefined}>{label}</span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "text-[9px] uppercase tracking-[0.2em] transition-all duration-300",
          active
            ? "text-brass opacity-100"
            : "-translate-x-1 text-ink-faint opacity-0 group-hover:translate-x-0 group-hover:opacity-100",
        )}
      >
        Selected
      </span>
    </button>
  );
}

export function Filters({
  value,
  onChange,
  categories,
  collections,
}: FiltersProps): React.ReactNode {
  const setCategory = (category: string | undefined) =>
    onChange({ ...value, category });
  const setCollection = (collection: string | undefined) =>
    onChange({ ...value, collection });
  const toggleInStock = () =>
    onChange({ ...value, inStock: value.inStock ? undefined : true });

  const hasFilters =
    Boolean(value.category) ||
    Boolean(value.collection) ||
    Boolean(value.inStock);

  return (
    <section className="flex flex-col gap-7" aria-label="Filters">
      <div>
        <h3 className="eyebrow mb-2.5">Category</h3>
        <div role="radiogroup" aria-label="Category" className="flex flex-col">
          <CategoryRow
            label="All"
            active={!value.category}
            onSelect={() => setCategory(undefined)}
          />
          {categories.map((category) => (
            <CategoryRow
              key={category}
              label={category}
              active={value.category === category}
              onSelect={() => setCategory(category)}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="eyebrow mb-3">Collection</h3>
        <div
          role="radiogroup"
          aria-label="Collection"
          className="flex flex-wrap gap-2"
        >
          <Chip
            label="All"
            active={!value.collection}
            onSelect={() => setCollection(undefined)}
          />
          {collections.map((collection) => (
            <Chip
              key={collection}
              label={collection}
              active={value.collection === collection}
              onSelect={() => setCollection(collection)}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="eyebrow mb-3">Availability</h3>
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(value.inStock)}
          onClick={toggleInStock}
          className="group flex items-center gap-3 text-left text-sm text-ink-muted transition-colors hover:text-ink-deep"
        >
          <span
            aria-hidden="true"
            className={cn(
              "relative flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-300",
              value.inStock
                ? "border-accent bg-accent"
                : "border-hairline bg-ground-chalk",
            )}
          >
            <span
              className={cn(
                "absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-ivory transition-[left] duration-300 ease-out",
                value.inStock ? "left-[18px]" : "left-[3px]",
              )}
            />
          </span>
          <span>In stock only</span>
        </button>
      </div>

      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange({})}
          className="self-start px-0 text-ink-muted hover:text-ink-deep"
        >
          Clear filters
          <span aria-hidden="true">×</span>
        </Button>
      )}
    </section>
  );
}
