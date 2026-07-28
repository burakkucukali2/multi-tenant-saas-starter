"use client";

import { formatNumber } from "@lib/formatters/string";
import { useLocale } from "next-intl";

export function useOverviewFormat() {
  const locale = useLocale();
  return {
    formatCount: (value: number) => formatNumber(value, locale),
  };
}
