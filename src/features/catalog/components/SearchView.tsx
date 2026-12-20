/* ------------------------------------------------------------------ */
/* SearchView                                                         */
/* ------------------------------------------------------------------ */
/* Catalog search input wired into the query facet.                   */
/* ------------------------------------------------------------------ */

import React from "react";

interface SearchViewProps {
  query: string;
  onChange: (next: string) => void;
  placeholder?: string;
}

export function SearchView({
  query,
  onChange,
  placeholder = "Search products",
}: SearchViewProps): React.ReactNode {
  return (
    <form role="search" className="flex gap-2" onSubmit={(event) => event.preventDefault()}>
      <label className="visually-hidden">Search products</label>
      <div className="flex flex-1 border border-hairline bg-ground-paper group relative">
        <input
          type="search"
          name="query"
          value={query}
          onChange={(event) => onChange(event.currentTarget.value)}
          placeholder={placeholder}
          aria-label="Search products"
          spellCheck={false}
          autoComplete="off"
          className="flex-1 h-10 bg-transparent border-0 text-ink placeholder:ink-faint focus:ring-0 sm:px-4"
        />
        {query.length > 0 && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink-deep"
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
    </form>
  );
}
