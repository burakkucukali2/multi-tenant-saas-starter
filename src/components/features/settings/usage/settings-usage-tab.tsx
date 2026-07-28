"use client";

import { useTranslations } from "next-intl";
import { UsageSummary } from "@components/features/settings/billing/usage-summary";
import type { SettingsData } from "@modules/settings/types";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsUsageTab({ workspace, billing, usage }: SettingsData) {
  const t = useTranslations("settings.usage");
  const activePlan =
    billing.plans.find(p => p.id === billing.activeSubscription?.plan_id) ?? null;
  const planLimits = activePlan?.limits ?? {};

  return (
    <div className="space-y-6">
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      {activePlan ? (
        <p className="text-sm text-muted-foreground">
          {t("currentPlan", { planName: activePlan.name })}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">{t("noSubscription")}</p>
      )}

      <UsageSummary
        slug={workspace.slug}
        workspaceId={workspace.id}
        planLimits={planLimits}
        initialUsage={usage}
      />
    </div>
  );
}
