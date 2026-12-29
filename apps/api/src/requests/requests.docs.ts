import { ApiBody, ApiQuery } from "@nestjs/swagger";
import { applyDecorators } from "@nestjs/common";
import { CATEGORIES, CITIES, REQUEST_LIMITS, REQUEST_SORTS } from "@rfq/shared";

export const createRequestBody = () =>
  ApiBody({
    schema: {
      type: "object",
      required: ["title", "category", "budget", "city"],
      additionalProperties: false,
      properties: {
        title: {
          type: "string",
          minLength: REQUEST_LIMITS.titleMin,
          maxLength: REQUEST_LIMITS.titleMax,
          example: "Website development",
        },
        category: { type: "string", enum: [...CATEGORIES] },
        budget: {
          oneOf: [
            { type: "string", example: "5000.00" },
            { type: "number", example: 5000 },
          ],
          description: "Positive AED amount, at most two decimal places",
        },
        city: { type: "string", enum: [...CITIES] },
        description: {
          type: "string",
          maxLength: REQUEST_LIMITS.descriptionMax,
        },
      },
    },
  });

export const listRequestQueries = () =>
  applyDecorators(
    ApiQuery({ name: "category", enum: [...CATEGORIES], required: false }),
    ApiQuery({ name: "city", enum: [...CITIES], required: false }),
    ApiQuery({ name: "search", type: String, required: false }),
    ApiQuery({ name: "minBudget", type: String, required: false }),
    ApiQuery({ name: "maxBudget", type: String, required: false }),
    ApiQuery({ name: "sort", enum: [...REQUEST_SORTS], required: false }),
    ApiQuery({ name: "page", type: Number, required: false }),
    ApiQuery({ name: "limit", type: Number, required: false }),
  );

export const requestItemSchema = {
  type: "object",
  properties: {
    id: { type: "string", format: "uuid" },
    title: { type: "string" },
    category: { type: "string", enum: [...CATEGORIES] },
    budget: { type: "string", example: "5000.00" },
    currency: { type: "string", example: "AED" },
    city: { type: "string", enum: [...CITIES] },
    description: { type: "string", nullable: true },
    quoteCount: { type: "integer", minimum: 0, example: 3 },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

export const requestListResponseSchema = {
  type: "object",
  properties: {
    data: { type: "array", items: requestItemSchema },
    meta: {
      type: "object",
      properties: {
        page: { type: "integer", example: 1 },
        limit: { type: "integer", example: REQUEST_LIMITS.defaultPageSize },
        total: { type: "integer", example: 12 },
        totalPages: { type: "integer", example: 1 },
      },
    },
  },
};
