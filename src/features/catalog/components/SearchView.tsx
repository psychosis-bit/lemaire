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
  placeholder = "Search the archive",
}: SearchViewProps): React.ReactNode {
  const inputId = React.useId();

  return (
    <form
      role="search"
      className="relative"
      onSubmit={(event) => event.preventDefault()}
    >
      <label className="visually-hidden" htmlFor={inputId}>
        Search products
      </label>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-ink-muted"
      >
        <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
          <circle
            cx="8.6"
            cy="8.6"
            r="5.6"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M12.9 12.9l4.1 4.1"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <input
        id={inputId}
        type="search"
        name="query"
        value={query}
        onChange={(event) => onChange(event.currentTarget.value)}
        placeholder={placeholder}
        aria-label="Search products"
        spellCheck={false}
        autoComplete="off"
        className="h-11 w-full border-0 border-b border-hairline bg-transparent pl-7 pr-8 text-sm text-ink-deep outline-none transition-colors placeholder:text-ink-faint hover:border-ink-faint focus:border-accent focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
      />
      {query.length > 0 && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-hairline text-ink-muted transition-colors hover:border-ink-deep hover:text-ink-deep"
          aria-label="Clear search"
        >
          <span aria-hidden="true" className="text-sm leading-none">
            ×
          </span>
        </button>
      )}
    </form>
  );
}
