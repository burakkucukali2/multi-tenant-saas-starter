"use client";

import type { AdminOverviewAnalyticsPayload } from "@modules/admin/types";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";

import { buildAdminOverviewViewModel } from "./build-overview-view-model";
import type { AdminOverviewViewModel } from "./types";

export function useAdminOverviewViewModel(
  payload: AdminOverviewAnalyticsPayload | undefined,
  initialData?: AdminOverviewViewModel
) {
  const t = useTranslations("admin.overviewAnalytics");
  const tStats = useTranslations("admin.stats");
  const locale = useLocale();

  return useMemo(() => {
    if (!payload?.stats) {
      return initialData;
    }
    return buildAdminOverviewViewModel(payload, t, tStats, locale);
  }, [payload, locale, t, tStats, initialData]);
}
