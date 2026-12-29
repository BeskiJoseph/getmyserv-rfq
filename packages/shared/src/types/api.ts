import type { CURRENCY } from "../constants/marketplace";

export interface RequestItem {
  id: string;
  title: string;
  category: string;
  budget: string;
  currency: typeof CURRENCY;
  city: string;
  description: string | null;
  quoteCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RequestList {
  data: RequestItem[];
  meta: PageMeta;
}

export interface MarketplaceStats {
  totalRequests: number;
  totalQuotes: number;
  cities: number;
  categories: number;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiError {
  statusCode: number;
  code: string;
  message: string;
  errors?: FieldError[];
  requestId: string;
}
