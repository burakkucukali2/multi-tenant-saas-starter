import { createRequestContext } from "@lib/server/context";
import {
  getActivePlansService,
  getActiveSubscriptionService,
  getBillingSettingsService,
} from "@modules/billing/billing.service";
import { getProfileById } from "@modules/auth/auth.service";
import { getWorkspaceEnterpriseSubscriptionService } from "@modules/enterprise/enterprise.service";
import { getTwoFactorStatusService } from "@modules/otp/otp.service";
import type { SettingsData } from "@modules/settings/types";
import { getWorkspaceUsageService } from "@modules/usage/usage.service";
import { getInvitesService } from "@modules/workspace/invites/invites.service";

import { getWorkspaceMembersService } from "../workspace.service";

export async function getSettingsData(
  slug: string,
  checkoutSuccess = false
): Promise<SettingsData> {
  const ctx = await createRequestContext(slug);
  const { workspace, role, capabilities } = ctx.membership!;
  const currentUserId = ctx.user.id;

  const [members, invites, plans, activeSubscription, billingSettings, usage, profile, twoFactorEnabled, enterpriseSubscription] =
    await Promise.all([
      getWorkspaceMembersService(ctx.supabase, workspace.id),
      getInvitesService(ctx.supabase, workspace.id),
      getActivePlansService(ctx.supabase),
      getActiveSubscriptionService(ctx.supabase, workspace.id),
      getBillingSettingsService(ctx.supabase),
      getWorkspaceUsageService(ctx.supabase, workspace.id),
      getProfileById(ctx.supabase, currentUserId),
      getTwoFactorStatusService(ctx.supabase, currentUserId),
      getWorkspaceEnterpriseSubscriptionService(ctx.supabase, workspace.id),
    ]);

  return {
    workspace,
    currentUserId,
    currentUserRole: role,
    capabilities,
    currentUserFullName: profile?.full_name ?? null,
    currentUserEmail: ctx.user.email ?? undefined,
    hasPasswordProvider: ctx.user.identities?.some((i) => i.provider === "email") ?? false,
    twoFactorEnabled,
    members,
    invites,
    billing: {
      plans,
      activeSubscription,
      yearlyDiscountPercentage: billingSettings.yearly_discount_percentage,
    },
    enterpriseSubscription,
    usage,
    checkoutSuccess,
  };
}
