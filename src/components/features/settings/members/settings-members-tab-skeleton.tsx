"use client";

import { Card, CardContent, CardHeader } from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";
import { useTranslations } from "next-intl";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

const MEMBER_ROW_COUNT = 3;
const INVITE_ROW_COUNT = 4;

function MemberRowSkeleton() {
  return (
    <div className="flex items-center justify-between px-6 py-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <div className="space-y-1">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-36" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-7 w-20 rounded-md" />
        <Skeleton className="h-7 w-7 rounded-md" />
      </div>
    </div>
  );
}

function InviteRowSkeleton() {
  return (
    <div className="flex items-center justify-between px-6 py-3">
      <div className="space-y-1">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-24" />
      </div>
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-7 w-7 rounded-md" />
      </div>
    </div>
  );
}

export function SettingsMembersTabSkeleton() {
  const t = useTranslations("settings.members");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />
        <Skeleton className="h-9 w-28 rounded-md" />
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-24" />
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border">
          {Array.from({ length: MEMBER_ROW_COUNT }).map((_, i) => (
            <MemberRowSkeleton key={i} />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border">
          {Array.from({ length: INVITE_ROW_COUNT }).map((_, i) => (
            <InviteRowSkeleton key={i} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
