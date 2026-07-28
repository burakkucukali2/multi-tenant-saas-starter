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

export function SettingsProfileTabSkeleton() {
  const t = useTranslations("settings.profile");

  return (
    <div className="space-y-6">
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-9 w-full rounded-md" />
            <Skeleton className="h-3.5 w-48" />
          </div>
        </CardContent>
        <CardFooter className="justify-end border-t border-border">
          <Skeleton className="h-9 w-28 rounded-md" />
        </CardFooter>
      </Card>

      <SettingsTabTitleGroup title={t("security")} subtitle={t("securityDescription")} />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded" />
            <Skeleton className="h-5 w-32" />
          </div>
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardFooter className="border-t border-border">
          <Skeleton className="h-9 w-36 rounded-md" />
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <Skeleton className="mt-0.5 size-9 shrink-0 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-40" />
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
