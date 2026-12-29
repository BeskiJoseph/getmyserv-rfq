"use client";
import {
  CATEGORIES,
  CITIES,
  REQUEST_LIMITS,
  listRequestsSchema,
  type ListRequestsQuery,
  type RequestSort,
} from "@rfq/shared";
import { Search, SlidersHorizontal, List, LayoutGrid, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Field } from "../../../components/ui/field";

type ChangeFilters = (patch: Partial<ListRequestsQuery>) => void;
export type ViewMode = "list" | "grid";

const SORT_OPTIONS: { value: RequestSort; label: string }[] = [
  { value: "latest", label: "Latest" },
  { value: "oldest", label: "Oldest" },
  { value: "budget-asc", label: "Lowest budget" },
  { value: "budget-desc", label: "Highest budget" },
  { value: "most-quoted", label: "Most quoted" },
];

export function SearchBox({
  search,
  onChange,
}: {
  search?: string;
  onChange: ChangeFilters;
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("search");
    onChange({
      search: typeof value === "string" ? value.trim() || undefined : undefined,
    });
  };
  return (
    <form
      className="search-box"
      onSubmit={submit}
      role="search"
      key={search ?? ""}
    >
      <Search size={20} aria-hidden="true" />
      <input
        aria-label="Search requests"
        name="search"
        type="search"
        placeholder="Search requests..."
        maxLength={REQUEST_LIMITS.searchMax}
        defaultValue={search ?? ""}
      />
      {search && (
        <button
          type="button"
          className="icon-button search-clear"
          aria-label="Clear search"
          onClick={() => onChange({ search: undefined })}
        >
          <X size={16} />
        </button>
      )}
      <button type="submit" className="search-submit">
        Search
      </button>
    </form>
  );
}

export function ViewToggle({
  view,
  onChange,
}: {
  view: ViewMode;
  onChange: (value: ViewMode) => void;
}) {
  return (
    <div className="view-toggle" aria-label="Request layout">
      <button
        type="button"
        title="List view"
        aria-label="List view"
        aria-pressed={view === "list"}
        onClick={() => onChange("list")}
      >
        <List size={19} />
      </button>
      <button
        type="button"
        title="Grid view"
        aria-label="Grid view"
        aria-pressed={view === "grid"}
        onClick={() => onChange("grid")}
      >
        <LayoutGrid size={18} />
      </button>
    </div>
  );
}

function BudgetFilter({
  filters,
  onChange,
}: {
  filters: ListRequestsQuery;
  onChange: ChangeFilters;
}) {
  const [error, setError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const min = String(data.get("min") ?? "").trim();
    const max = String(data.get("max") ?? "").trim();
    const parsed = listRequestsSchema.safeParse({
      minBudget: min || undefined,
      maxBudget: max || undefined,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your budget range");
      return;
    }
    setError("");
    onChange({
      minBudget: parsed.data.minBudget,
      maxBudget: parsed.data.maxBudget,
    });
  };
  return (
    <form className="budget-filter" onSubmit={submit} noValidate>
      <Field id="filter-min" label="Min budget (AED)">
        <input
          id="filter-min"
          name="min"
          className="control"
          inputMode="decimal"
          placeholder="0"
          defaultValue={filters.minBudget ?? ""}
        />
      </Field>
      <Field id="filter-max" label="Max budget (AED)">
        <input
          id="filter-max"
          name="max"
          className="control"
          inputMode="decimal"
          placeholder="Any"
          defaultValue={filters.maxBudget ?? ""}
        />
      </Field>
      <button type="submit" className="secondary-button apply-budget">
        Apply
      </button>
      {error && (
        <p className="field-error budget-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

export function Filters({
  filters,
  onChange,
  onReset,
  hasFilters,
}: {
  filters: ListRequestsQuery;
  onChange: ChangeFilters;
  onReset: () => void;
  hasFilters: boolean;
}) {
  return (
    <>
      <div className="category-chips" aria-label="Filter by category">
        <button
          type="button"
          aria-pressed={!filters.category}
          className="category-chip"
          onClick={() => onChange({ category: undefined })}
        >
          All categories
        </button>
        {CATEGORIES.map((category) => (
          <button
            type="button"
            aria-pressed={filters.category === category}
            className="category-chip"
            key={category}
            onClick={() => onChange({ category })}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="filter-row">
        <div className="filter-select">
          <label htmlFor="filter-sort">Sort by:</label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(event) => {
              const option = SORT_OPTIONS.find(
                ({ value }) => value === event.target.value,
              );
              if (option) onChange({ sort: option.value });
            }}
          >
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-select">
          <label htmlFor="filter-city">City:</label>
          <select
            id="filter-city"
            value={filters.city ?? ""}
            onChange={(event) =>
              onChange({
                city: CITIES.find((city) => city === event.target.value),
              })
            }
          >
            <option value="">All cities</option>
            {CITIES.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </div>
        {hasFilters && (
          <button
            className="text-button clear-filters"
            onClick={onReset}
            type="button"
          >
            <X size={15} /> Clear filters
          </button>
        )}
      </div>
      <details
        className="advanced-filters"
        open={filters.minBudget || filters.maxBudget ? true : undefined}
      >
        <summary>
          <SlidersHorizontal size={16} /> Budget range
          {(filters.minBudget || filters.maxBudget) && (
            <span className="active-dot" />
          )}
        </summary>
        <BudgetFilter
          key={`${filters.minBudget ?? ""}:${filters.maxBudget ?? ""}`}
          filters={filters}
          onChange={onChange}
        />
      </details>
    </>
  );
}
