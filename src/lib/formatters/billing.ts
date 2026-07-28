import { FEATURE_LABELS } from "@lib/constants/billing";
import {
  formatMoneyFromMinorUnits,
  type FormatMoneyOptions,
} from "@lib/money";

export function formatCurrency(
  amountInCents: number,
  currency: string,
  locale: string = "en-US",
  options?: FormatMoneyOptions
): string {
  return formatMoneyFromMinorUnits(amountInCents, currency, locale, options);
}

export function formatFeatureValue(value: unknown): string {
  if (value === -1) return "Unlimited";
  if (value === "all") return "All integrations";
  if (Array.isArray(value)) return (value as string[]).join(", ");
  if (typeof value === "boolean" && value) return "Yes";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value.charAt(0).toUpperCase() + value.slice(1);
  return String(value);
}

export function formatFeatureLabel(key: string): string {
  return (
    FEATURE_LABELS[key] ??
    key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

export function formatStorageValue(key: string, value: unknown): string {
  if (key === "storage_gb") {
    if (value === -1) return "Unlimited";
    return `${value} GB`;
  }
  return formatFeatureValue(value);
}
