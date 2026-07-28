"use client";

import { Card, CardContent } from "@components/ui/card";
import { ShieldCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";

export function SettingsOwnerBillingNotice() {
  const t = useTranslations("settings.permission");

  return (
    <Card
      data-testid="e2e-owner-billing-notice"
      className="rounded-2xl border border-border/80 bg-muted/20 py-0 shadow-sm ring-1 ring-border/40 dark:ring-foreground/10"
    >
      <CardContent className="flex items-start gap-4 px-5 py-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-border/70 bg-background ring-1 ring-border/40">
          <ShieldCheckIcon className="size-5 text-primary" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">{t("ownerOnlyTitle")}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{t("ownerOnlyDescription")}</p>
        </div>
      </CardContent>
    </Card>
  );
}
