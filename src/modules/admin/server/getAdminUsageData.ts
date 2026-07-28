import { createAdminContextWithPermission } from "@lib/server/admin-context";
import {
  adminGetUsageSummaryService,
  adminListUsageEventsService,
} from "@modules/admin/admin.service";

import type { AdminUsageEventListResult, AdminUsageSummary } from "../types";

export type AdminUsageDataInput = {
  page?: number;
  workspaceId?: string;
  userId?: string;
  metric?: string;
  eventType?: string;
  /** ISO timestamp. Defaults to 24h ago for the summary and list. */
  since?: string;
  until?: string;
  pageSize?: number;
};

export type AdminUsageData = {
  summary: AdminUsageSummary;
  events: AdminUsageEventListResult;
};

const DEFAULT_PAGE_SIZE = 50;

export async function getAdminUsageData(params: AdminUsageDataInput): Promise<AdminUsageData> {
  const { supabase } = await createAdminContextWithPermission("usage:read");

  const limit = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const offset = (Math.max(1, params.page ?? 1) - 1) * limit;

  const [summary, events] = await Promise.all([
    adminGetUsageSummaryService(supabase, { since: params.since ?? null }),
    adminListUsageEventsService(supabase, {
      limit,
      offset,
      workspaceId: params.workspaceId,
      userId: params.userId,
      metric: params.metric,
      eventType: params.eventType,
      since: params.since,
      until: params.until,
    }),
  ]);

  return { summary, events };
}
