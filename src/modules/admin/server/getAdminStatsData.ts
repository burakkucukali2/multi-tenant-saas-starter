import { formatNumber } from "@lib/formatters/string";
import { getAdminServerContext } from "@lib/server/admin-server";
import { getAdminStatsService } from "@modules/admin/admin.service";
import type { StatsViewModel } from "@modules/admin/types";

export async function getAdminStatsData(): Promise<StatsViewModel> {
  const { supabase } = await getAdminServerContext();
  const raw = await getAdminStatsService(supabase);

  const avg =
    raw.total_workspaces > 0
      ? (raw.total_memberships / raw.total_workspaces).toFixed(1)
      : "0";

  return {
    totalUsers: formatNumber(raw.total_users),
    totalWorkspaces: formatNumber(raw.total_workspaces),
    activeSubs: formatNumber(raw.active_subscriptions),
    pastDue: raw.past_due,
    pastDueLabel: raw.past_due > 0 ? `${raw.past_due} past due` : "All in good standing",
    pendingInvites: formatNumber(raw.pending_invites),
    totalInvitesSent: formatNumber(raw.total_invites_sent),
    totalMemberships: formatNumber(raw.total_memberships),
    avgMembershipsPerWorkspace: `Avg ${avg} per workspace`,
  };
}
