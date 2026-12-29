import { z } from "zod";

const originSchema = z.url().refine((value) => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return ["http:", "https:"].includes(url.protocol) && url.origin === value;
}, "WEB_ORIGIN must be an HTTP(S) origin without a trailing slash");

const environmentSchema = z.object({
  API_PORT: z
    .string()
    .regex(/^\d+$/)
    .default("4000")
    .transform(Number)
    .pipe(z.number().int().min(1).max(65535)),
  WEB_ORIGIN: originSchema.default("http://localhost:3000"),
  DATABASE_URL: z
    .url()
    .refine(
      (value) =>
        URL.canParse(value) &&
        ["postgres:", "postgresql:"].includes(new URL(value).protocol),
    ),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type Environment = z.output<typeof environmentSchema>;

export function getEnvironment(): Environment {
  const result = environmentSchema.safeParse(process.env);
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join("."));
    // Never print environment values: the database URL contains credentials.
    throw new Error(
      `Invalid environment configuration: ${[...new Set(fields)].join(", ")}`,
    );
  }
  return result.data;
}
