/* ------------------------------------------------------------------ */
/* Filters                                                            */
/* ------------------------------------------------------------------ */
/* Multi-facet filtering: category, collection and stock status,      */
/* plus a reset action. Emits the full filter bundle on every change. */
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
        "flex-shrink-0 px-3 py-1.5 text-xs font-medium border border-hairline rounded-none transition-colors",
        active
          ? "bg-ink-deep text-ground-paper border-ink-deep"
          : "bg-transparent text-ink-muted hover:text-ink-deep hover:bg-ground-chalk",
      )}
    >
      {label}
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
    Boolean(value.category) || Boolean(value.collection) || Boolean(value.inStock);

  return (
    <section className="flex flex-column gap-4">
      <div className="flex flex-wrap gap-2">
        <h3 className="visually-hidden">Filter by category</h3>
        <div role="radiogroup" aria-label="Category">
          <Chip
            label="All"
            active={!value.category}
            onSelect={() => setCategory(undefined)}
          />
          {categories.map((category) => (
            <Chip
              key={category}
              label={category}
              active={value.category === category}
              onSelect={() => setCategory(category)}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <h3 className="visually-hidden">Filter by collection</h3>
        <div role="radiogroup" aria-label="Collection">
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

      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(value.inStock)}
          onClick={toggleInStock}
          className={cn(
            "inline-flex items-center gap-2 border border-hairline px-3 py-1.5 rounded-none text-xs font-medium transition-colors",
            value.inStock
              ? "bg-ink-deep text-ground-paper border-ink-deep"
              : "bg-transparent text-ink-muted hover:text-ink-deep hover:bg-ground-chalk",
          )}
        >
          {value.inStock ? "In stock only" : "In stock only"}
        </button>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => onChange({})}>
            Reset filters
          </Button>
        )}
      </div>
    </section>
  );
}
