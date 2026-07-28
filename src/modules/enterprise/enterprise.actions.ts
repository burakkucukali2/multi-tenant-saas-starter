"use server";

import { AppError } from "@lib/app-error";
import { createAdminContextWithPermission } from "@lib/server/admin-context";
import { createRequestContext } from "@lib/server/context";
import {
  adminAssignEnterpriseSubscriptionService,
  adminGetEnterpriseSubscriptionService,
  adminListEnterpriseSubscriptionsService,
  adminRemoveEnterpriseSubscriptionService,
  adminUpdateEnterpriseSubscriptionService,
  getWorkspaceEnterpriseSubscriptionService,
} from "@modules/enterprise/enterprise.service";
import type {
  AdminListEnterpriseResult,
  EnterpriseEntitlementOverrides,
  EnterpriseSubscription,
  EnterpriseSubscriptionWithMeta,
} from "@modules/enterprise/types";

export async function adminListEnterpriseSubscriptionsAction(params: {
  limit?: number;
  offset?: number;
}): Promise<AdminListEnterpriseResult> {
  const { supabase } = await createAdminContextWithPermission("enterprise:read");
  return adminListEnterpriseSubscriptionsService(supabase, params);
}

export async function adminGetEnterpriseSubscriptionAction(
  workspaceId: string
): Promise<EnterpriseSubscriptionWithMeta | null> {
  const { supabase } = await createAdminContextWithPermission("enterprise:read");
  return adminGetEnterpriseSubscriptionService(supabase, workspaceId);
}

export async function adminAssignEnterpriseSubscriptionAction(params: {
  workspaceId: string;
  customPriceMonthly: number | null;
  customPriceYearly: number | null;
  currency: string;
  entitlementOverrides: EnterpriseEntitlementOverrides;
  contractNotes: string | null;
  enterprisePlanProductId: string;
  reason?: string;
}): Promise<{ enterpriseId: string }> {
  const { supabase } = await createAdminContextWithPermission("enterprise:manage");
  return adminAssignEnterpriseSubscriptionService(supabase, params);
}

export async function adminUpdateEnterpriseSubscriptionAction(params: {
  enterpriseId: string;
  workspaceId: string;
  customPriceMonthly?: number | null;
  customPriceYearly?: number | null;
  currency?: string;
  entitlementOverrides?: EnterpriseEntitlementOverrides;
  contractNotes?: string | null;
  enterprisePlanProductId?: string;
  reason?: string;
}): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("enterprise:manage");
  return adminUpdateEnterpriseSubscriptionService(supabase, params);
}

export async function adminRemoveEnterpriseSubscriptionAction(
  enterpriseId: string,
  reason?: string
): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("enterprise:manage");
  return adminRemoveEnterpriseSubscriptionService(supabase, enterpriseId, reason);
}

export async function getWorkspaceEnterpriseSubscriptionAction(
  slug: string
): Promise<EnterpriseSubscription | null> {
  const { supabase, membership } = await createRequestContext(slug);
  if (!membership) throw new AppError("Forbidden", 403);
  return getWorkspaceEnterpriseSubscriptionService(supabase, membership.workspace.id);
}
