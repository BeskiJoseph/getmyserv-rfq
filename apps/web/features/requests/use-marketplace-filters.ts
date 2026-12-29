"use client";
import {
  listRequestsSchema,
  requestIdSchema,
  type ListRequestsQuery,
} from "@rfq/shared";
import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

const DEFAULT_FILTERS = listRequestsSchema.parse({});
const FILTER_KEYS = Object.keys(listRequestsSchema.shape);

function readFilters(params: URLSearchParams): ListRequestsQuery {
  const values = Object.fromEntries(
    FILTER_KEYS.flatMap((key) => {
      const value = params.get(key);
      return value === null || value === "" ? [] : [[key, value]];
    }),
  );
  const result = listRequestsSchema.safeParse(values);
  return result.success ? result.data : DEFAULT_FILTERS;
}

function changeUrl(update: (params: URLSearchParams) => void, replace = false) {
  const url = new URL(window.location.href);
  update(url.searchParams);
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
}

export function useMarketplaceFilters() {
  const searchParams = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const filters = readFilters(params);
  const validId = requestIdSchema.safeParse(params.get("request"));
  const detailId = validId.success ? validId.data : null;
  const update = useCallback(
    (patch: Partial<ListRequestsQuery>, resetPage = true) => {
      changeUrl((current) => {
        for (const [key, value] of Object.entries(patch)) {
          if (
            value === undefined ||
            value === "" ||
            value === DEFAULT_FILTERS[key as keyof ListRequestsQuery]
          )
            current.delete(key);
          else current.set(key, String(value));
        }
        if (resetPage) current.delete("page");
      });
    },
    [],
  );
  const reset = useCallback(
    () =>
      changeUrl((current) => {
        for (const key of FILTER_KEYS) current.delete(key);
        current.delete("request");
      }),
    [],
  );
  const showDetail = useCallback(
    (id: string | null) =>
      changeUrl((current) => {
        if (id) current.set("request", id);
        else current.delete("request");
      }),
    [],
  );
  return {
    filters,
    detailId,
    update,
    reset,
    showDetail,
    hasFilters: Boolean(
      filters.category ||
      filters.city ||
      filters.search ||
      filters.minBudget ||
      filters.maxBudget ||
      filters.sort !== "latest",
    ),
  };
}
