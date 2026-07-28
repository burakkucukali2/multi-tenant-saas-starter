"use client";

import { useLocale } from "next-intl";

export function useChartLocale(): string {
  return useLocale();
}
