"use client";

import { InvoicesSection } from "@components/features/settings/billing/components/invoices-section";
import type { SettingsData } from "@modules/settings/types";
import { useTranslations } from "next-intl";

import { SettingsOwnerBillingNotice } from "@components/features/settings/shared/settings-owner-billing-notice";
import { SettingsTabTitleGroup } from "@components/features/settings/shared/settings-tab-title-group";

export function SettingsInvoicesTab({
  workspace,
  billing,
  capabilities,
}: SettingsData) {
  const t = useTranslations("settings.invoices");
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
        <InvoicesSection
          workspaceSlug={workspace.slug}
          canManage={canManageBilling}
          enabled={canManageBilling}
        />
      )}
    </div>
  );
}
