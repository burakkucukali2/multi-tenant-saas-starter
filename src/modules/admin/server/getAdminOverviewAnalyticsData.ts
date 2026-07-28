import { hasPlatformPermission } from "@lib/rbac/platform";
import { getAdminServerContext } from "@lib/server/admin-server";
import {
  adminGetUsageSummaryService,
  adminListSubscriptionsService,
  adminListWorkspacesService,
  getAdminStatsService,
} from "@modules/admin/admin.service";
import type { AdminOverviewAnalyticsPayload } from "@modules/admin/types";

export type { AdminOverviewAnalyticsPayload };

export async function getAdminOverviewAnalyticsData(): Promise<AdminOverviewAnalyticsPayload> {
  const { supabase, role } = await getAdminServerContext();
  const usageSince = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [stats, subscriptionsResult, workspacesResult, usageSummary] = await Promise.all([
    getAdminStatsService(supabase),
    adminListSubscriptionsService(supabase, { limit: 100, offset: 0 }),
    adminListWorkspacesService(supabase, { limit: 20, offset: 0 }),
    hasPlatformPermission(role, "usage:read")
      ? adminGetUsageSummaryService(supabase, { since: usageSince })
      : Promise.resolve(null),
  ]);

  return {
    stats,
    usageSummary,
    subscriptions: subscriptionsResult.subscriptions,
    workspaces: workspacesResult.workspaces,
    usageWindowKey: "24h",
  };
}
