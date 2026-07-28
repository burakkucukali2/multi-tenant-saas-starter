import type { MetricFormat } from "./types";

export function formatMetricValue(
  value: number,
  format: MetricFormat = "number",
  locale?: string
): string {
  const intlLocale = locale;
  if (format === "percent") {
    return `${new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 1 }).format(value)}%`;
  }
  if (format === "bytes") return formatBytes(value, intlLocale);
  if (format === "compact") {
    return new Intl.NumberFormat(intlLocale, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  }
  return new Intl.NumberFormat(intlLocale).format(value);
}

function formatBytes(bytes: number, locale?: string): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  const formatted = new Intl.NumberFormat(locale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(size);
  return `${formatted} ${units[unit]}`;
}
