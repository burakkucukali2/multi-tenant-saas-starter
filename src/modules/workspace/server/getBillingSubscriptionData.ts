import type { WorkspaceCapabilities } from "@lib/rbac/capabilities";
import { createRequestContext } from "@lib/server/context";
import {
  getActivePlansService,
  getActiveSubscriptionService,
  getBillingSettingsService,
} from "@modules/billing/billing.service";
import type { BillingData } from "@modules/billing/types";
import { getWorkspaceEnterpriseSubscriptionService } from "@modules/enterprise/enterprise.service";
import type { EnterpriseSubscription } from "@modules/enterprise/types";
import type { Workspace } from "@modules/workspace/types";

export async function getBillingSubscriptionData(
  slug: string,
  checkoutSuccess = false
): Promise<{
  workspace: Workspace;
  capabilities: WorkspaceCapabilities;
  billing: BillingData;
  enterpriseSubscription: EnterpriseSubscription | null;
  checkoutSuccess: boolean;
}> {
  const ctx = await createRequestContext(slug);
  const { workspace, capabilities } = ctx.membership!;

  const [plans, activeSubscription, billingSettings, enterpriseSubscription] = await Promise.all([
    getActivePlansService(ctx.supabase),
    getActiveSubscriptionService(ctx.supabase, workspace.id),
    getBillingSettingsService(ctx.supabase),
    getWorkspaceEnterpriseSubscriptionService(ctx.supabase, workspace.id),
  ]);

  return {
    workspace,
    capabilities,
    billing: {
      plans,
      activeSubscription,
      yearlyDiscountPercentage: billingSettings.yearly_discount_percentage,
    },
    enterpriseSubscription,
    checkoutSuccess,
  };
}
