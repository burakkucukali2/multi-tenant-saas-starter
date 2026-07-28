"use client";

import { useBillingAnalytics } from "@components/features/settings/billing/hooks/useBillingAnalytics";
import { useBillingTabData } from "@components/features/settings/billing/hooks/useBillingTabData";
import { SettingsBillingTabPanels } from "@components/features/settings/billing/settings-billing-tab-panels";
import type { WorkspaceCapabilities } from "@lib/rbac/capabilities";
import type { BillingData } from "@modules/billing/types";
import type { EnterpriseSubscription } from "@modules/enterprise/types";
import type { Workspace } from "@modules/workspace/types";
import { useTranslations } from "next-intl";

interface SettingsBillingTabProps {
  workspace: Workspace;
  billing: BillingData;
  enterpriseSubscription: EnterpriseSubscription | null;
  checkoutSuccess: boolean;
  capabilities: WorkspaceCapabilities;
}

export function SettingsBillingTab({
  workspace,
  billing,
  enterpriseSubscription,
  checkoutSuccess,
  capabilities,
}: SettingsBillingTabProps) {
  const t = useTranslations("settings.billing");
  const canManage = capabilities.manageBilling;

  const { billingInterval, setBillingInterval, plansData, planActions } = useBillingTabData({
    workspaceId: workspace.id,
    workspaceSlug: workspace.slug,
    billing,
    checkoutSuccess,
    canManage,
  });

  const {
    plans, yearlyDiscountPercentage, activeSubscription, hasActiveSubscription,
    isPolling, hasYearlyDiscount, startCheckout, loadingPlanId, pollingTimedOut,
    upgradeActivated,
    promoCode, setPromoCode, promoError, promoValidating, appliedPromo,
    applyPromoCode, removePromoCode,
  } = plansData;

  const {
    pendingChange, cancelLoading, resumeLoading, prorationPreview, prorationLoading,
    isUpgrade, isDowngrade, requestPlanChange, confirmPlanChange, dismissPendingChange,
    handleCancel, handleResume,
  } = planActions;

  const resolvedSubscription = activeSubscription ?? billing.activeSubscription;
  const resolvedHasActiveSubscription = resolvedSubscription !== null;
  const currentPlan = plans.find((p) => p.id === resolvedSubscription?.plan_id) ?? null;
  const scheduledPlan = plans.find((p) => p.id === resolvedSubscription?.scheduled_plan_id) ?? null;

  useBillingAnalytics({
    workspaceId: workspace.id,
    plans,
    hasActiveSubscription: resolvedHasActiveSubscription,
    checkoutSuccess,
    activeSubscription: resolvedSubscription,
  });

  return (
    <SettingsBillingTabPanels
      title={t("title")}
      subtitle={canManage ? t("description") : undefined}
      canManage={canManage}
      checkoutSuccess={checkoutSuccess}
      upgradeActivated={upgradeActivated}
      isPolling={isPolling}
      pollingTimedOut={pollingTimedOut}
      hasActiveSubscription={resolvedHasActiveSubscription}
      enterpriseSubscription={enterpriseSubscription}
      activeSubscription={resolvedSubscription}
      currentPlan={currentPlan}
      scheduledPlan={scheduledPlan}
      cancelLoading={cancelLoading}
      resumeLoading={resumeLoading}
      onCancel={handleCancel}
      onResume={handleResume}
      plans={plans}
      billingInterval={billingInterval}
      setBillingInterval={setBillingInterval}
      yearlyDiscountPercentage={yearlyDiscountPercentage}
      hasYearlyDiscount={hasYearlyDiscount}
      loadingPlanId={loadingPlanId}
      appliedPromo={appliedPromo}
      promoCode={promoCode}
      setPromoCode={setPromoCode}
      promoError={promoError}
      promoValidating={promoValidating}
      applyPromoCode={applyPromoCode}
      removePromoCode={removePromoCode}
      onPlanSelect={hasActiveSubscription ? requestPlanChange : startCheckout}
      isUpgrade={isUpgrade}
      isDowngrade={isDowngrade}
      pendingChange={pendingChange}
      prorationPreview={prorationPreview}
      prorationLoading={prorationLoading}
      workspaceSlug={workspace.slug}
      dismissPendingChange={dismissPendingChange}
      confirmPlanChange={confirmPlanChange}
    />
  );
}
