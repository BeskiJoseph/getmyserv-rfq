"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ListRequestsQuery } from "@rfq/shared";
import {
  createRequest,
  fetchRequest,
  fetchRequests,
  fetchStats,
  requestKeys,
} from "./api";

export function useRequests(filters: ListRequestsQuery) {
  return useQuery({
    queryKey: requestKeys.list(filters),
    queryFn: ({ signal }) => fetchRequests(filters, signal),
  });
}
export function useRequest(id: string | null) {
  return useQuery({
    queryKey: requestKeys.detail(id ?? ""),
    queryFn: ({ signal }) => fetchRequest(id ?? "", signal),
    enabled: id !== null,
  });
}
export function useMarketplaceStats() {
  return useQuery({
    queryKey: requestKeys.stats,
    queryFn: ({ signal }) => fetchStats(signal),
  });
}
export function useCreateRequest() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createRequest,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: requestKeys.all }),
        client.invalidateQueries({ queryKey: requestKeys.stats }),
      ]);
    },
  });
}
