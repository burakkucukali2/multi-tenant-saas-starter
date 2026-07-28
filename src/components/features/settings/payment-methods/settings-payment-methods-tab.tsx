"use client";

import { PaymentMethodsSection } from "@components/features/settings/billing/components/payment-methods-section";
import { PaymentRecoveryPanel } from "@components/features/settings/billing/components/payment-recovery-panel";
import type { SettingsData } from "@modules/settings/types";
import { useTranslations } from "next-intl";

import { SettingsOwnerBillingNotice } from "@components/features/settings/shared/settings-owner-billing-notice";
import { SettingsTabTitleGroup } from "@components/features/settings/shared/settings-tab-title-group";

export function SettingsPaymentMethodsTab({
  workspace,
  billing,
  capabilities,
}: SettingsData) {
  const t = useTranslations("settings.paymentMethods");
  const activeSubscription = billing.activeSubscription;
  const canManageBilling = capabilities.manageBilling;

  return (
    <div className="space-y-8">
      <SettingsTabTitleGroup
        title={t("title")}
        subtitle={canManageBilling ? t("description") : undefined}
      />

      {!canManageBilling ? (
        <SettingsOwnerBillingNotice />
      ) : !activeSubscription ? (
        <p className="text-sm text-muted-foreground">{t("noSubscription")}</p>
      ) : (
        <>
          <PaymentRecoveryPanel
            workspaceSlug={workspace.slug}
            subscription={activeSubscription}
            canManage={canManageBilling}
          />
          <PaymentMethodsSection
            workspaceSlug={workspace.slug}
            canManage={canManageBilling}
            enabled={canManageBilling}
          />
        </>
      )}
    </div>
  );
}
