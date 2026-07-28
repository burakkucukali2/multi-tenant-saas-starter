"use client";

import { MetricCard } from "@components/analytics";
import { dashboardKpiGridClass } from "@design-system/layouts/dashboard";
import { useLocale } from "next-intl";

import type { AdminOverviewKpi } from "./types";

type OverviewKpiGridProps = {
  items: AdminOverviewKpi[];
  className?: string;
};

export function OverviewKpiGrid({ items, className }: OverviewKpiGridProps) {
  const locale = useLocale();

  return (
    <div className={className ?? dashboardKpiGridClass}>
      {items.map((kpi) => (
        <MetricCard
          key={kpi.id}
          label={kpi.label}
          value={kpi.value}
          format={kpi.format}
          caption={kpi.description}
          locale={locale}
        />
      ))}
    </div>
  );
}
