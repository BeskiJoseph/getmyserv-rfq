export const API_PREFIX = "api/v1";
export const APP_NAME = "GetMyServ RFQ";
export const CURRENCY = "AED";
export const CATEGORIES = [
  "IT & Technology",
  "Accounting & Finance",
  "Business Services",
  "Marketing & Design",
  "Construction & Maintenance",
  "Legal & Consulting",
  "Other",
] as const;
export const CITIES = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Ras Al Khaimah",
  "Fujairah",
  "Umm Al Quwain",
  "Al Ain",
] as const;

export const REQUEST_LIMITS = {
  titleMin: 5,
  titleMax: 120,
  descriptionMax: 3000,
  searchMax: 120,
  defaultPageSize: 12,
  maxPageSize: 50,
  maxPage: 10000,
} as const;

export const REQUEST_SORTS = [
  "latest",
  "oldest",
  "budget-asc",
  "budget-desc",
  "most-quoted",
] as const;

export type Category = (typeof CATEGORIES)[number];
export type City = (typeof CITIES)[number];
export type RequestSort = (typeof REQUEST_SORTS)[number];
