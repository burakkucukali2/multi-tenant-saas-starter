"use client";

import { ActiveSubscriptionBillingSection } from "@components/features/settings/billing/active-subscription-billing-section";
import { BillingStatusBanner } from "@components/features/settings/billing/components/billing-status-banner";
import { EnterpriseBillingPanel } from "@components/features/settings/billing/components/enterprise-billing-panel";
import { SettingsBillingPlanArea } from "@components/features/settings/billing/settings-billing-plan-area";
import type { SettingsBillingTabPanelsProps } from "@components/features/settings/billing/settings-billing-tab-panels-props";
import { SettingsOwnerBillingNotice } from "@components/features/settings/shared/settings-owner-billing-notice";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsBillingTabPanels(props: SettingsBillingTabPanelsProps) {
  return (
    <div className="space-y-8">
      <SettingsTabTitleGroup title={props.title} subtitle={props.subtitle} />

      {props.canManage && (
        <BillingStatusBanner
          checkoutSuccess={props.checkoutSuccess}
          upgradeActivated={props.upgradeActivated}
          isPolling={props.isPolling}
          pollingTimedOut={props.pollingTimedOut}
          hasActiveSubscription={props.hasActiveSubscription}
        />
      )}

      {props.enterpriseSubscription && (
        <EnterpriseBillingPanel
          enterpriseSubscription={props.enterpriseSubscription}
          currentPeriodEnd={props.activeSubscription?.current_period_end ?? null}
          billingInterval={props.activeSubscription?.billing_interval ?? null}
        />
      )}

      {props.hasActiveSubscription && props.activeSubscription && (
        <ActiveSubscriptionBillingSection
          subscription={props.activeSubscription}
          currentPlan={props.currentPlan}
          scheduledPlan={props.scheduledPlan}
          canManage={props.canManage}
          cancelLoading={props.cancelLoading}
          resumeLoading={props.resumeLoading}
          onCancel={props.onCancel}
          onResume={props.onResume}
        />
      )}

      {!props.canManage && !props.hasActiveSubscription && <SettingsOwnerBillingNotice />}

      {props.canManage && (
        <SettingsBillingPlanArea
          plans={props.plans}
          activeSubscription={props.activeSubscription}
          hasActiveSubscription={props.hasActiveSubscription}
          billingInterval={props.billingInterval}
          setBillingInterval={props.setBillingInterval}
          yearlyDiscountPercentage={props.yearlyDiscountPercentage}
          hasYearlyDiscount={props.hasYearlyDiscount}
          loadingPlanId={props.loadingPlanId}
          appliedPromo={props.appliedPromo}
          promoCode={props.promoCode}
          setPromoCode={props.setPromoCode}
          promoError={props.promoError}
          promoValidating={props.promoValidating}
          applyPromoCode={props.applyPromoCode}
          removePromoCode={props.removePromoCode}
          onPlanSelect={props.onPlanSelect}
          isUpgrade={props.isUpgrade}
          isDowngrade={props.isDowngrade}
          pendingChange={props.pendingChange}
          prorationPreview={props.prorationPreview}
          prorationLoading={props.prorationLoading}
          workspaceSlug={props.workspaceSlug}
          currentPlan={props.currentPlan}
          dismissPendingChange={props.dismissPendingChange}
          confirmPlanChange={props.confirmPlanChange}
        />
      )}
    </div>
  );
}
