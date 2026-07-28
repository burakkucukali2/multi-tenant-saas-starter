"use client";

import { SubscriptionStatusBadge } from "@components/features/admin/subscription-status-badge";
import type { AdminSubscription } from "@modules/admin/types";
import { CreditCardIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface WorkspaceSubscriptionSectionProps {
  subscription: AdminSubscription | null;
}

export function WorkspaceSubscriptionSection({ subscription }: WorkspaceSubscriptionSectionProps) {
  const t = useTranslations("admin.workspaceDetailDialog");

  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <CreditCardIcon className="size-3.5" />
        {t("subscription")}
      </p>
      {subscription ? (
        <div className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
          <span className="font-medium">{subscription.plan_name}</span>
          <SubscriptionStatusBadge status={subscription.status} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t("noActiveSubscription")}</p>
      )}
    </div>
  );
}
