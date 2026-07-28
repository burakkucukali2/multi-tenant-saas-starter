"use client";

import { SubscriptionStatusCard } from "@components/ui/subscription-status-card";
import type { Subscription } from "@modules/billing/types";
import { CalendarClockIcon, ClockIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

export type ScheduledSubscriptionChangeBannerProps = {
  subscription: Subscription;
  scheduledPlanName: string | null;
  canManage: boolean;
  resumeLoading: boolean;
  onRequestResume: () => void;
};

export function ScheduledSubscriptionChangeBanner({
  subscription,
  scheduledPlanName,
  canManage,
  resumeLoading,
  onRequestResume,
}: ScheduledSubscriptionChangeBannerProps) {
  const t = useTranslations("settings.billing");
  const formatter = useFormatter();
  const periodEnd = subscription.current_period_end;
  const dateLabel = formatter.dateTime(new Date(periodEnd), { dateStyle: "long" });
  const hasScheduledDowngrade = !!subscription.scheduled_plan_id;
  const isCancelScheduled = subscription.cancel_at_period_end;

  if (hasScheduledDowngrade) {
    return (
      <SubscriptionStatusCard
        variant="info"
        icon={<CalendarClockIcon />}
        title={t("scheduledDowngrade", { plan: scheduledPlanName ?? t("unknownPlan") })}
        description={t("scheduledDowngradeDescription", { date: dateLabel })}
        action={
          canManage
            ? {
                label: t("cancelScheduledDowngrade"),
                onClick: onRequestResume,
                loading: resumeLoading,
              }
            : undefined
        }
      />
    );
  }

  if (isCancelScheduled) {
    return (
      <SubscriptionStatusCard
        variant="warning"
        icon={<ClockIcon />}
        title={t("cancellationScheduled")}
        description={t("cancellationScheduledDescription", { date: dateLabel })}
        action={
          canManage
            ? {
                label: t("resumeSubscription"),
                onClick: onRequestResume,
                loading: resumeLoading,
              }
            : undefined
        }
      />
    );
  }

  return null;
}
