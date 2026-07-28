"use client";

import { Skeleton } from "@components/ui/skeleton";
import { useTranslations } from "next-intl";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

const METRIC_ROW_COUNT = 4;

export function SettingsUsageTabSkeleton() {
  const t = useTranslations("settings.usage");

  return (
    <div className="space-y-6">
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      <Skeleton className="h-4 w-48" />

      <div className="rounded-lg border border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3.5 w-36" />
        </div>

        <ul className="space-y-3">
          {Array.from({ length: METRIC_ROW_COUNT }).map((_, i) => (
            <li key={i} className="space-y-1">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-3.5 w-16" />
              </div>
              <Skeleton className="h-1.5 w-full rounded-full" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
