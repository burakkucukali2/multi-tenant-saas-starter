"use client";

import { Skeleton } from "@components/ui/skeleton";
import { useTranslations } from "next-intl";

import { PlanCardSkeleton } from "./components/plan-card-skeleton";
import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsBillingTabSkeleton() {
  const t = useTranslations("settings.billing");

  return (
    <div className="space-y-8">
      <SettingsTabTitleGroup title={t("title")} />

      <div className="flex justify-center">
        <div className="inline-flex items-center gap-3">
          <Skeleton className="h-4 w-14" />
          <Skeleton className="h-6 w-11 rounded-full" />
          <Skeleton className="h-4 w-12" />
        </div>
      </div>

      <div className="flex justify-center">
        <div className="w-full max-w-sm">
          <div className="flex gap-2">
            <Skeleton className="h-9 flex-1 rounded-md" />
            <Skeleton className="h-9 w-16 rounded-md" />
          </div>
        </div>
      </div>

      <div className="grid w-full items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
        <PlanCardSkeleton />
        <PlanCardSkeleton />
        <PlanCardSkeleton />
      </div>
    </div>
  );
}
