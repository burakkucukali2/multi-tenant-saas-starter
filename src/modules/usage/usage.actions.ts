"use server";

import { createRequestContext } from "@lib/server/context";

import {
  checkUsageLimitService,
  getWorkspaceUsageService,
  listRecentEventsService,
  trackUsageService,
} from "./usage.service";
import type { TrackUsageParams } from "./types";

type TrackUsageActionInput = Omit<TrackUsageParams, "workspaceId" | "userId">;

/**
 * Server action wrapper around trackUsageService. Resolves workspace + caller
 * from the authenticated session so components never pass workspaceId directly.
 */
export async function trackUsageAction(slug: string, input: TrackUsageActionInput) {
  const { supabase, user, membership } = await createRequestContext(slug);

  return trackUsageService(supabase, {
    ...input,
    workspaceId: membership.workspace.id,
    userId: user.id,
  });
}

export async function checkUsageLimitAction(slug: string, metric: string) {
  const { supabase, membership } = await createRequestContext(slug);
  return checkUsageLimitService(supabase, membership.workspace.id, metric);
}

export async function getWorkspaceUsageAction(slug: string) {
  const { supabase, membership } = await createRequestContext(slug);
  return getWorkspaceUsageService(supabase, membership.workspace.id);
}

export async function listUsageEventsAction(slug: string, limit = 50) {
  const { supabase, membership } = await createRequestContext(slug);
  return listRecentEventsService(supabase, membership.workspace.id, limit);
}
