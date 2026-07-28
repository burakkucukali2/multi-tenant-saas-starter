"use client";

import { Card, CardContent, CardHeader } from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";
import { useTranslations } from "next-intl";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsDangerTabSkeleton() {
  const t = useTranslations("settings.danger");

  return (
    <div className="space-y-6">
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      <Card className="border-destructive/40">
        <CardHeader>
          <div className="flex items-start gap-3">
            <Skeleton className="mt-0.5 size-9 shrink-0 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-64" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-9 w-36 rounded-md" />
        </CardContent>
      </Card>
    </div>
  );
}
