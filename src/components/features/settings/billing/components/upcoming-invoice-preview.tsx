"use client";

import { Card, CardContent } from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";
import { useUpcomingInvoice } from "@modules/billing/hooks/useUpcomingInvoice";
import { useFormatter, useTranslations } from "next-intl";

import { formatInvoiceMoney } from "./invoice-format";

interface UpcomingInvoicePreviewProps {
  workspaceSlug: string;
  enabled: boolean;
}

export function UpcomingInvoicePreview({ workspaceSlug, enabled }: UpcomingInvoicePreviewProps) {
  const t = useTranslations("settings.billing.upcomingInvoice");
  const formatter = useFormatter();
  const { upcomingInvoice, isLoading } = useUpcomingInvoice(workspaceSlug, enabled);

  if (!enabled) {
    return null;
  }

  if (isLoading) {
    return (
      <Card size="sm">
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-5 w-48" />
        </CardContent>
      </Card>
    );
  }

  if (!upcomingInvoice) {
    return null;
  }

  const amountLabel = formatInvoiceMoney(
    upcomingInvoice.amountDue,
    upcomingInvoice.currency,
    formatter
  );
  const dueLabel = upcomingInvoice.dueAt
    ? formatter.dateTime(new Date(upcomingInvoice.dueAt), { dateStyle: "medium" })
    : null;

  return (
    <Card size="sm">
      <CardContent className="space-y-1">
        <p className="text-sm font-medium">{t("title")}</p>
        <p className="text-sm text-muted-foreground">
          {dueLabel ? t("summaryWithDate", { amount: amountLabel, date: dueLabel }) : t("summary", { amount: amountLabel })}
        </p>
      </CardContent>
    </Card>
  );
}
