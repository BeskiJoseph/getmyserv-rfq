import { z } from "zod";
import { CURRENCY } from "../constants/marketplace";

const count = z.number().int().nonnegative();
export const requestItemSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  category: z.string(),
  budget: z.string().regex(/^\d+\.\d{2}$/),
  currency: z.literal(CURRENCY),
  city: z.string(),
  description: z.string().nullable(),
  quoteCount: count,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export const pageMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: count,
  totalPages: count,
});
export const requestListSchema = z.object({
  data: z.array(requestItemSchema),
  meta: pageMetaSchema,
});
export const marketplaceStatsSchema = z.object({
  totalRequests: count,
  totalQuotes: count,
  cities: count,
  categories: count,
});
export const fieldErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
});
export const apiErrorSchema = z.object({
  statusCode: z.number(),
  code: z.string(),
  message: z.string(),
  errors: z.array(fieldErrorSchema).optional(),
  requestId: z.string(),
});
