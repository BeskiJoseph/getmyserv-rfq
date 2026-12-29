import { BadRequestException, type PipeTransform } from "@nestjs/common";
import type { FieldError } from "@rfq/shared";
import type { z } from "zod";

export class SchemaValidationPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: z.ZodType<T>) {}

  transform(input: unknown): T {
    const result = this.schema.safeParse(input);
    if (result.success) return result.data;

    const errors: FieldError[] = result.error.issues.flatMap((issue) => {
      if (issue.code === "unrecognized_keys") {
        return issue.keys.map((key) => ({
          field: [...issue.path, key].join("."),
          message: "Unexpected field",
        }));
      }
      return [
        { field: issue.path.join(".") || "input", message: issue.message },
      ];
    });
    throw new BadRequestException({
      code: "VALIDATION_ERROR",
      message: "Invalid request data",
      errors,
    });
  }
}
