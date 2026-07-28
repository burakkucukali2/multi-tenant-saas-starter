export const STRIPE_ZERO_DECIMAL_CURRENCIES = new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "JPY",
  "KMF",
  "KRW",
  "MGA",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF",
]);

export const STRIPE_THREE_DECIMAL_CURRENCIES = new Set(["BHD", "JOD", "KWD", "OMR", "TND"]);

export type FormatMoneyOptions = {
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
};

export function normalizeCurrencyCode(currency: string): string {
  const code = currency.trim().toUpperCase();
  return code.length > 0 ? code : "USD";
}

export function getStripeMinorUnitExponent(currency: string): number {
  const code = normalizeCurrencyCode(currency);
  if (STRIPE_ZERO_DECIMAL_CURRENCIES.has(code)) return 0;
  if (STRIPE_THREE_DECIMAL_CURRENCIES.has(code)) return 3;
  return 2;
}

export function getStripeMinorUnitFactor(currency: string): number {
  return 10 ** getStripeMinorUnitExponent(currency);
}

export function minorUnitsToMajor(minorUnits: number, currency: string): number {
  return minorUnits / getStripeMinorUnitFactor(currency);
}

export function majorUnitsToMinor(majorUnits: number, currency: string): number {
  return Math.round(majorUnits * getStripeMinorUnitFactor(currency));
}

export function getLocaleNumberSeparators(locale: string): { decimal: string; group: string } {
  const parts = new Intl.NumberFormat(locale).formatToParts(1234.5);
  let decimal = ".";
  let group = ",";

  for (const part of parts) {
    if (part.type === "decimal") decimal = part.value;
    if (part.type === "group") group = part.value;
  }

  return { decimal, group };
}

export function formatMoneyFromMinorUnits(
  amountInMinorUnits: number,
  currency: string,
  locale = "en-US",
  options?: FormatMoneyOptions
): string {
  const code = normalizeCurrencyCode(currency);
  const exponent = getStripeMinorUnitExponent(code);
  const major = minorUnitsToMajor(amountInMinorUnits, code);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: options?.minimumFractionDigits ?? exponent,
    maximumFractionDigits: options?.maximumFractionDigits ?? exponent,
  }).format(major);
}

export function formatMoneyInputFromMinorUnits(
  amountInMinorUnits: number | null,
  currency: string,
  locale: string
): string {
  if (amountInMinorUnits === null) return "";

  const code = normalizeCurrencyCode(currency);
  const exponent = getStripeMinorUnitExponent(code);
  const major = minorUnitsToMajor(amountInMinorUnits, code);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: exponent,
    maximumFractionDigits: exponent,
  }).format(major);
}

function stripCurrencySymbols(value: string): string {
  return value.replace(/[^\d.,'\s-]/g, "");
}

function removeGroupingSeparators(value: string, group: string): string {
  if (!group) return value;
  return value.split(group).join("");
}

function parseMajorUnits(value: string, currency: string, locale: string): number | null {
  const trimmed = stripCurrencySymbols(value.trim());
  if (!trimmed) return null;

  const { decimal, group } = getLocaleNumberSeparators(locale);
  const exponent = getStripeMinorUnitExponent(currency);
  const withoutGroups = removeGroupingSeparators(trimmed, group);

  if (exponent === 0) {
    const digits = withoutGroups.replace(/\D/g, "");
    if (!digits) return null;
    return Number(digits);
  }

  const decimalIndex = withoutGroups.lastIndexOf(decimal);
  if (decimalIndex === -1) {
    const integerPart = withoutGroups.replace(/\D/g, "");
    if (!integerPart) return null;
    return Number(integerPart);
  }

  const integerPart = withoutGroups.slice(0, decimalIndex).replace(/\D/g, "");
  const fractionPart = withoutGroups.slice(decimalIndex + 1).replace(/\D/g, "");
  if (!integerPart && !fractionPart) return null;

  const normalizedFraction = fractionPart.slice(0, exponent).padEnd(exponent, "0");
  const major = Number(`${integerPart || "0"}.${normalizedFraction}`);
  return Number.isFinite(major) ? major : null;
}

export function parseMoneyInputToMinorUnits(
  input: string,
  currency: string,
  locale: string
): number | null {
  const major = parseMajorUnits(input, currency, locale);
  if (major === null) return null;
  return majorUnitsToMinor(major, currency);
}

export function sanitizeMoneyInput(input: string, locale: string, currency: string): string {
  const { decimal, group } = getLocaleNumberSeparators(locale);
  const exponent = getStripeMinorUnitExponent(currency);
  const allowed = new Set(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", decimal, group]);
  let sanitized = "";
  let decimalUsed = false;

  for (const char of input) {
    if (char === decimal) {
      if (exponent === 0 || decimalUsed) continue;
      decimalUsed = true;
      sanitized += char;
      continue;
    }

    if (!allowed.has(char)) continue;
    sanitized += char;
  }

  return sanitized;
}

export function formatPlanIntervalSuffix(interval: "month" | "year"): string {
  return interval === "year" ? "/yr" : "/mo";
}

export function formatPlanPriceFromMinorUnits(
  amountInMinorUnits: number | null,
  currency: string,
  interval: "month" | "year",
  locale: string,
  freeLabel: string
): string {
  if (amountInMinorUnits === null) return freeLabel;
  return `${formatMoneyFromMinorUnits(amountInMinorUnits, currency, locale)}${formatPlanIntervalSuffix(interval)}`;
}
