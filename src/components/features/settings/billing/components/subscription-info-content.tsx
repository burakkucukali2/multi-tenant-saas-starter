"use client";

import { ScheduledSubscriptionChangeBanner } from "@components/shared/scheduled-subscription-change-banner";
import { SubscriptionStatusCard } from "@components/ui/subscription-status-card";
import type { Plan, Subscription } from "@modules/billing/types";
import { AlertTriangleIcon, InfoIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

interface SubscriptionInfoContentProps {
  subscription: Subscription;
  currentPlan: Plan | null;
  scheduledPlan: Plan | null;
  canManage: boolean;
  cancelLoading: boolean;
  resumeLoading: boolean;
  onOpenCancel: () => void;
  onOpenResume: () => void;
}

export function SubscriptionInfoContent({
  subscription,
  currentPlan,
  scheduledPlan,
  canManage,
  cancelLoading,
  resumeLoading,
  onOpenCancel,
  onOpenResume,
}: SubscriptionInfoContentProps) {
  const t = useTranslations("settings.billing");
  const formatter = useFormatter();

  const isGracePeriod =
    subscription.status === "past_due" &&
    !!subscription.grace_period_ends_at &&
    new Date(subscription.grace_period_ends_at) > new Date();
  const hasScheduledDowngrade = !!subscription.scheduled_plan_id;
  const isCancelScheduled = subscription.cancel_at_period_end;

  const billingBadge = subscription.billing_interval
    ? subscription.billing_interval === "year"
      ? ` · ${t("billedYearly")}`
      : ` · ${t("billedMonthly")}`
    : "";

  const planTitle = `${currentPlan ? currentPlan.name : t("unknownPlan")}${billingBadge}`;

  const periodEndLabel = formatter.dateTime(new Date(subscription.current_period_end), {
    dateStyle: "long",
  });

  const renewalDescription =
    isCancelScheduled || hasScheduledDowngrade
      ? t("accessUntil", { date: periodEndLabel })
      : t("renewsOn", { date: periodEndLabel });

  return (
    <div className="space-y-3">
      {isGracePeriod && (
        <SubscriptionStatusCard
          variant="warning"
          icon={<AlertTriangleIcon />}
          title={t("paymentFailed")}
          description={t("paymentFailedDescription", {
            date: formatter.dateTime(new Date(subscription.grace_period_ends_at!), {
              dateStyle: "long",
            }),
          })}
        />
      )}

      <ScheduledSubscriptionChangeBanner
        subscription={subscription}
        scheduledPlanName={scheduledPlan?.name ?? null}
        canManage={canManage}
        resumeLoading={resumeLoading}
        onRequestResume={onOpenResume}
      />

      <SubscriptionStatusCard
        variant="neutral"
        icon={<InfoIcon />}
        title={planTitle}
        description={renewalDescription}
        action={
          canManage && !isCancelScheduled && !hasScheduledDowngrade
            ? { label: t("cancelSubscription"), onClick: onOpenCancel, loading: cancelLoading }
            : undefined
        }
      />
    </div>
  );
}
