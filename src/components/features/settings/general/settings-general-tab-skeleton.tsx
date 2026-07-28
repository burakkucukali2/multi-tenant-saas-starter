"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";
import { useTranslations } from "next-intl";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsGeneralTabSkeleton() {
  const t = useTranslations("settings.general");

  return (
    <div className="space-y-6">
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-8" />
            <Skeleton className="h-9 w-full rounded-md" />
            <Skeleton className="h-3.5 w-56" />
          </div>
        </CardContent>
        <CardFooter className="justify-end border-t border-border">
          <Skeleton className="h-9 w-28 rounded-md" />
        </CardFooter>
      </Card>
    </div>
  );
}
