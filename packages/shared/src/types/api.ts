import type { z } from "zod";
import type {
  requestItemSchema,
  pageMetaSchema,
  requestListSchema,
  marketplaceStatsSchema,
  fieldErrorSchema,
  apiErrorSchema,
} from "../schemas/api-response.schema";

export type RequestItem = z.infer<typeof requestItemSchema>;
export type PageMeta = z.infer<typeof pageMetaSchema>;
export type RequestList = z.infer<typeof requestListSchema>;
export type MarketplaceStats = z.infer<typeof marketplaceStatsSchema>;
export type FieldError = z.infer<typeof fieldErrorSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
