import { Prisma } from "@prisma/client";
import {
  CURRENCY,
  type ListRequestsQuery,
  type RequestItem,
} from "@rfq/shared";

export const requestSelection = {
  id: true,
  title: true,
  category: true,
  budget: true,
  city: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { quotes: true } },
} satisfies Prisma.RequestSelect;

type SelectedRequest = Prisma.RequestGetPayload<{
  select: typeof requestSelection;
}>;

export function toRequestItem(row: SelectedRequest): RequestItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    budget: row.budget.toFixed(2),
    currency: CURRENCY,
    city: row.city,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    quoteCount: row._count.quotes,
  };
}

export function buildRequestFilters(
  query: ListRequestsQuery,
): Prisma.RequestWhereInput {
  const where: Prisma.RequestWhereInput = {};
  if (query.category) where.category = query.category;
  if (query.city) where.city = query.city;
  if (query.minBudget || query.maxBudget) {
    where.budget = {
      ...(query.minBudget ? { gte: new Prisma.Decimal(query.minBudget) } : {}),
      ...(query.maxBudget ? { lte: new Prisma.Decimal(query.maxBudget) } : {}),
    };
  }
  if (query.search) {
    // Prisma's PostgreSQL contains uses LIKE/ILIKE; escape wildcard characters
    // so the user can search for literal %, _ and backslash.
    const contains = query.search.replace(/[\\%_]/g, "\\$&");
    where.OR = [
      { title: { contains, mode: "insensitive" } },
      { description: { contains, mode: "insensitive" } },
      { category: { contains, mode: "insensitive" } },
    ];
  }
  return where;
}

export function buildRequestOrder(
  sort: ListRequestsQuery["sort"],
): Prisma.RequestOrderByWithRelationInput[] {
  switch (sort) {
    case "oldest":
      return [{ createdAt: "asc" }, { id: "asc" }];
    case "budget-asc":
      return [{ budget: "asc" }, { id: "asc" }];
    case "budget-desc":
      return [{ budget: "desc" }, { id: "asc" }];
    case "most-quoted":
      return [
        { quotes: { _count: "desc" } },
        { createdAt: "desc" },
        { id: "asc" },
      ];
    case "latest":
      return [{ createdAt: "desc" }, { id: "asc" }];
  }
}
