"use client";

import { Badge } from "@components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card";
import { formatCurrency } from "@lib/formatters/billing";
import type { EnterpriseSubscription } from "@modules/enterprise/types";
import { ShieldCheckIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

interface EnterpriseBillingPanelProps {
  enterpriseSubscription: EnterpriseSubscription;
  currentPeriodEnd: string | null;
  billingInterval: "month" | "year" | null;
}

function formatPrice(cents: number | null, currency: string, locale: string): string {
  if (cents === null) return "—";
  return formatCurrency(cents, currency, locale);
}

export function EnterpriseBillingPanel({
  enterpriseSubscription,
  currentPeriodEnd,
  billingInterval,
}: EnterpriseBillingPanelProps) {
  const t = useTranslations("settings.billing.enterprise");
  const locale = useLocale();

  const displayPrice =
    billingInterval === "year"
      ? enterpriseSubscription.custom_price_yearly
      : enterpriseSubscription.custom_price_monthly;

  const overrides = enterpriseSubscription.entitlement_overrides as Record<string, unknown>;
  const hasOverrides = Object.keys(overrides).length > 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheckIcon className="size-4 text-primary" />
          {t("title")}
          <Badge variant="secondary" className="ml-auto text-xs">
            {t("badge")}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">{t("negotiatedPrice")}</p>
            <p className="mt-0.5 font-medium">
              {formatPrice(displayPrice, enterpriseSubscription.currency, locale)}
              {billingInterval && (
                <span className="text-muted-foreground">
                  /{billingInterval === "year" ? t("year") : t("month")}
                </span>
              )}
            </p>
          </div>
          {currentPeriodEnd && (
            <div>
              <p className="text-muted-foreground">{t("renewalDate")}</p>
              <p className="mt-0.5 font-medium">
                {new Date(currentPeriodEnd).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>

        {hasOverrides && (
          <div>
            <p className="mb-2 text-sm text-muted-foreground">{t("customEntitlements")}</p>
            <div className="flex flex-wrap gap-1.5">
              {typeof overrides.max_seats === "number" && (
                <Badge variant="outline" className="text-xs">
                  {overrides.max_seats === -1 ? t("unlimited") : overrides.max_seats} {t("seats")}
                </Badge>
              )}
              {typeof overrides.max_projects === "number" && (
                <Badge variant="outline" className="text-xs">
                  {overrides.max_projects === -1 ? t("unlimited") : overrides.max_projects}{" "}
                  {t("projects")}
                </Badge>
              )}
              {overrides.sso === true && (
                <Badge variant="outline" className="text-xs">
                  SSO
                </Badge>
              )}
              {overrides.audit_logs === true && (
                <Badge variant="outline" className="text-xs">
                  {t("auditLogs")}
                </Badge>
              )}
              {overrides.priority_support === true && (
                <Badge variant="outline" className="text-xs">
                  {t("prioritySupport")}
                </Badge>
              )}
              {overrides.analytics === true && (
                <Badge variant="outline" className="text-xs">
                  {t("analytics")}
                </Badge>
              )}
            </div>
          </div>
        )}

        <p className="text-xs text-muted-foreground">{t("contactSales")}</p>
      </CardContent>
    </Card>
  );
}
