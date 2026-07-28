"use client";

import { Card, CardContent } from "@components/ui/card";
import { useTranslations } from "next-intl";

import { InvoicesTableCardSkeleton } from "./invoices-table-card-skeleton";
import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsInvoicesTabSkeleton() {
  const t = useTranslations("settings.invoices");

  return (
    <div className="space-y-8">
      <SettingsTabTitleGroup title={t("title")} />
      <Card className="gap-0 overflow-hidden py-0">
        <CardContent className="px-0">
          <InvoicesTableCardSkeleton />
        </CardContent>
      </Card>
    </div>
  );
}
