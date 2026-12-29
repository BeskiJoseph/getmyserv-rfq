const moneyFormatter = new Intl.NumberFormat("en-AE", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const dateFormatter = new Intl.DateTimeFormat("en-AE", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

// Decimal(12,2) is within the safe integer-cent range for display only.
// No monetary arithmetic is performed with JS numbers.
export function formatCurrency(value: string): string {
  return `AED ${moneyFormatter.format(Number(value))}`;
}

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}
