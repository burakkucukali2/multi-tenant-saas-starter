"use client";

import { Card, CardContent } from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";
import { useTranslations } from "next-intl";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsPaymentMethodsTabSkeleton() {
  const t = useTranslations("settings.paymentMethods");

  return (
    <div className="space-y-8">
      <SettingsTabTitleGroup title={t("title")} />
      <Card className="gap-0 overflow-hidden py-0">
        <CardContent className="px-0">
          <div className="divide-y divide-border">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 px-4 py-4">
                <Skeleton className="size-11 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
        <div className="border-t border-border bg-muted/20 px-4 py-3">
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </Card>
    </div>
  );
}
