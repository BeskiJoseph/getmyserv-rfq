import { apiErrorSchema, type FieldError } from "@rfq/shared";
import type { z } from "zod";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 0,
    public readonly fieldErrors: FieldError[] = [],
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function apiFetch<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL.replace(/\/$/, "")}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new ApiClientError(
      "Unable to connect to the service. Please try again.",
    );
  }

  const raw: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(raw);
    throw new ApiClientError(
      parsed.success
        ? parsed.data.message
        : "Something went wrong. Please try again.",
      response.status,
      parsed.success ? (parsed.data.errors ?? []) : [],
    );
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success)
    throw new ApiClientError(
      "The service returned an unexpected response. Please try again.",
    );
  return parsed.data;
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiClientError
    ? error.message
    : "Something went wrong. Please try again.";
}
