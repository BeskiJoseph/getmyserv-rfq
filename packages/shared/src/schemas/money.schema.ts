import { z } from "zod";

// Decimal(12,2) allows at most ten integer digits. No rounding is performed.
const decimalPattern = /^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/;

export const decimalMoneySchema = z
  .string()
  .trim()
  .regex(
    decimalPattern,
    "Enter an AED amount with at most 10 integer and 2 decimal digits",
  )
  .transform((value) => {
    const [integer, fraction = ""] = value.split(".");
    return `${integer}.${fraction.padEnd(2, "0")}`;
  });

export const positiveMoneySchema = decimalMoneySchema.refine(
  (value) => value !== "0.00",
  "Budget must be greater than zero",
);

// Used only after validating a decimal string; integer cents preserve exactness.
export function toMinorUnits(value: string): bigint {
  const [integer, fraction = ""] = value.split(".");
  return BigInt(integer ?? "0") * 100n + BigInt(fraction.padEnd(2, "0"));
}
