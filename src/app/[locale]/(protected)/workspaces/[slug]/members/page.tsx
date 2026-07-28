import { Suspense } from "react";

import { SettingsMembersTab } from "@components/features/settings/members/settings-members-tab";
import { SettingsMembersTabSkeleton } from "@components/features/settings/members/settings-members-tab-skeleton";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { createRequestContext } from "@lib/server/context";
import { getProfileById } from "@modules/auth/auth.service";
import { getTwoFactorStatusService } from "@modules/otp/otp.service";
import {
  getActivePlansService,
  getActiveSubscriptionService,
  getBillingSettingsService,
} from "@modules/billing/billing.service";
import { getWorkspaceEnterpriseSubscriptionService } from "@modules/enterprise/enterprise.service";
import { getWorkspaceUsageService } from "@modules/usage/usage.service";
import { getInvitesService } from "@modules/workspace/invites/invites.service";
import { getWorkspaceMembersService } from "@modules/workspace/workspace.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceSettings", slug });
}

async function MembersContent({ slug }: { slug: string }) {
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

  const data = {
    workspace,
    currentUserId,
    currentUserRole: role,
    capabilities,
    currentUserFullName:
      typeof profile?.full_name === "string" ? profile.full_name : null,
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
    checkoutSuccess: false,
  };

  return <SettingsMembersTab {...data} />;
}

export default async function MembersPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-4 py-6 mt-6 sm:px-6">
          <Suspense fallback={<SettingsMembersTabSkeleton />}>
            <MembersContent slug={slug} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
