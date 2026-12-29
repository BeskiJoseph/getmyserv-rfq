import { z } from "zod";
import {
  CATEGORIES,
  CITIES,
  REQUEST_LIMITS,
  REQUEST_SORTS,
} from "../constants/marketplace";
import {
  decimalMoneySchema,
  positiveMoneySchema,
  toMinorUnits,
} from "./money.schema";

export const categorySchema = z.enum(CATEGORIES, {
  error: "Choose a supported category",
});
export const citySchema = z.enum(CITIES, {
  error: "Choose a supported UAE city",
});
export const requestIdSchema = z.uuid({ error: "Invalid request ID" });

export const createRequestSchema = z.strictObject({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(REQUEST_LIMITS.titleMin, "Title must be at least 5 characters")
    .max(REQUEST_LIMITS.titleMax, "Title must not exceed 120 characters"),
  category: categorySchema,
  // Decimal strings are the public API contract, but ordinary numeric JSON
  // inputs are accepted too and are validated without rounding.
  budget: z
    .union([z.string(), z.number()], { error: "Budget is required" })
    .transform(String)
    .pipe(positiveMoneySchema),
  city: citySchema,
  description: z
    .string()
    .trim()
    .max(REQUEST_LIMITS.descriptionMax)
    .optional()
    .transform((value) => value || undefined),
});

const positiveInteger = (maximum: number, field: string) =>
  z
    .string()
    .regex(/^[1-9]\d*$/, `${field} must be a positive integer`)
    .transform(Number)
    .pipe(z.number().int().max(maximum, `${field} must not exceed ${maximum}`));

const budgetRangeFields = {
  minBudget: decimalMoneySchema.optional(),
  maxBudget: decimalMoneySchema.optional(),
};
const budgetRangeSchema = z.object(budgetRangeFields);

export const listRequestsSchema = z
  .strictObject({
    category: categorySchema.optional(),
    city: citySchema.optional(),
    search: z
      .string()
      .trim()
      .max(REQUEST_LIMITS.searchMax)
      .optional()
      .transform((value) => value || undefined),
    ...budgetRangeFields,
    sort: z.enum(REQUEST_SORTS).default("latest"),
    page: z
      .string()
      .default("1")
      .pipe(positiveInteger(REQUEST_LIMITS.maxPage, "Page")),
    limit: z
      .string()
      .default(String(REQUEST_LIMITS.defaultPageSize))
      .pipe(positiveInteger(REQUEST_LIMITS.maxPageSize, "Limit")),
  })
  .refine(
    (value) =>
      value.minBudget === undefined ||
      value.maxBudget === undefined ||
      toMinorUnits(value.minBudget) <= toMinorUnits(value.maxBudget),
    {
      path: ["maxBudget"],
      message: "Maximum budget must be at least the minimum budget",
      when: ({ value }) => budgetRangeSchema.safeParse(value).success,
    },
  );

export type CreateRequestInput = z.input<typeof createRequestSchema>;
export type CreateRequest = z.output<typeof createRequestSchema>;
export type ListRequestsQuery = z.output<typeof listRequestsSchema>;
