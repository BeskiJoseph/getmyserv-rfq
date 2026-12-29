import {
  marketplaceStatsSchema,
  requestItemSchema,
  requestListSchema,
  type CreateRequest,
  type ListRequestsQuery,
} from "@rfq/shared";
import { apiFetch } from "../../lib/api-client";

export const requestKeys = {
  all: ["requests"] as const,
  list: (filters: ListRequestsQuery) => ["requests", "list", filters] as const,
  detail: (id: string) => ["requests", "detail", id] as const,
  stats: ["marketplace", "stats"] as const,
};

export function fetchRequests(
  filters: ListRequestsQuery,
  signal?: AbortSignal,
) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") query.set(name, String(value));
  }
  return apiFetch(`/requests?${query}`, requestListSchema, { signal });
}

export function fetchRequest(id: string, signal?: AbortSignal) {
  return apiFetch(`/requests/${encodeURIComponent(id)}`, requestItemSchema, {
    signal,
  });
}

export function createRequest(input: CreateRequest) {
  return apiFetch("/requests", requestItemSchema, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchStats(signal?: AbortSignal) {
  return apiFetch("/stats", marketplaceStatsSchema, { signal });
}
