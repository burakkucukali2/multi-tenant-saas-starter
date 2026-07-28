import { getTranslations } from "next-intl/server";

import { getAdminStatsData } from "@modules/admin/server/getAdminStatsData";
import type { StatsViewModel } from "@modules/admin/types";
import { PRIMARY_STATS_CONFIG, SECONDARY_STATS_CONFIG } from "@components/features/admin/config";
import { StatsSection } from "@components/features/admin/stats-section";
import type { StatConfig, StatItem } from "@components/features/admin/types";

function mapWithTitles(
  stats: StatsViewModel,
  config: readonly StatConfig[],
  titles: Record<string, string>
): StatItem[] {
  return config.map((c) => ({
    id: c.id,
    title: titles[c.id] ?? c.title,
    value: c.getValue(stats),
    icon: c.icon,
    description: c.getDescription?.(stats),
  }));
}

export async function AdminStatsSectionServer() {
  const [stats, t] = await Promise.all([getAdminStatsData(), getTranslations("admin.stats")]);

  const titles: Record<string, string> = {
    total_users: t("totalUsers"),
    total_workspaces: t("totalWorkspaces"),
    active_subs: t("activeSubscriptions"),
    past_due: t("pastDue"),
    pending_invites: t("pendingInvites"),
    total_invites_sent: t("invitesSent"),
    total_memberships: t("totalMemberships"),
    avg_memberships: t("avgMemberships"),
  };

  return (
    <>
      <StatsSection
        items={mapWithTitles(stats, PRIMARY_STATS_CONFIG, titles)}
        className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      />
      <StatsSection
        items={mapWithTitles(stats, SECONDARY_STATS_CONFIG, titles)}
        className="mb-8 grid gap-4 sm:grid-cols-3"
      />
    </>
  );
}
