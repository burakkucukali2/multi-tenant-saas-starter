"use client";

import { AnalyticsCard, TimelineChart } from "@components/analytics";
import { activityTimeline } from "@mocks/dashboard";
import { useTranslations } from "next-intl";

export function AnalyticsActivity() {
  const t = useTranslations("dashboard.analytics.timeline");

  return (
    <AnalyticsCard title={t("title")} description={t("description")}>
      <TimelineChart events={activityTimeline} />
    </AnalyticsCard>
  );
}
