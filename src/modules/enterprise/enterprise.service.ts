import { AppError } from "@lib/app-error";
import { stripe } from "@lib/stripe/client";
import { getActiveSubscription } from "@modules/billing/billing.repository";
import { getWorkspaceBasic } from "@modules/billing/billing.repository";
import type { IDatabaseClient } from "@services/interfaces/database";

import {
  adminAssignEnterpriseSubscription,
  adminGetEnterpriseSubscription,
  adminListEnterpriseSubscriptions,
  adminRemoveEnterpriseSubscription,
  adminUpdateEnterpriseSubscription,
  getEnterpriseSubscriptionByWorkspace,
  updateEnterpriseStripePriceIds,
} from "./enterprise.repository";
import type {
  AdminListEnterpriseResult,
  EnterpriseEntitlementOverrides,
  EnterpriseSubscription,
  EnterpriseSubscriptionWithMeta,
} from "./types";

async function createEnterpriseStripePrice(params: {
  stripeProductId: string;
  unitAmount: number;
  currency: string;
  interval: "month" | "year";
  workspaceId: string;
  workspaceName: string;
}): Promise<string> {
  const price = await stripe.prices.create({
    product: params.stripeProductId,
    unit_amount: params.unitAmount,
    currency: params.currency,
    recurring: { interval: params.interval },
    nickname: `Enterprise custom – ${params.workspaceName} (${params.interval})`,
    metadata: {
      enterprise: "true",
      workspace_id: params.workspaceId,
    },
  });
  return price.id;
}

async function resolveEnterpriseStripePrices(params: {
  customPriceMonthly: number | null;
  customPriceYearly: number | null;
  currency: string;
  enterprisePlanProductId: string;
  workspaceId: string;
  workspaceName: string;
}): Promise<{ monthlyPriceId: string | null; yearlyPriceId: string | null }> {
  let monthlyPriceId: string | null = null;
  let yearlyPriceId: string | null = null;

  if (params.customPriceMonthly) {
    monthlyPriceId = await createEnterpriseStripePrice({
      stripeProductId: params.enterprisePlanProductId,
      unitAmount: params.customPriceMonthly,
      currency: params.currency,
      interval: "month",
      workspaceId: params.workspaceId,
      workspaceName: params.workspaceName,
    });
  }

  if (params.customPriceYearly) {
    yearlyPriceId = await createEnterpriseStripePrice({
      stripeProductId: params.enterprisePlanProductId,
      unitAmount: params.customPriceYearly,
      currency: params.currency,
      interval: "year",
      workspaceId: params.workspaceId,
      workspaceName: params.workspaceName,
    });
  }

  return { monthlyPriceId, yearlyPriceId };
}

export async function adminListEnterpriseSubscriptionsService(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number }
): Promise<AdminListEnterpriseResult> {
  return adminListEnterpriseSubscriptions(supabase, params);
}

export async function adminGetEnterpriseSubscriptionService(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<EnterpriseSubscriptionWithMeta | null> {
  return adminGetEnterpriseSubscription(supabase, workspaceId);
}

export async function adminAssignEnterpriseSubscriptionService(
  supabase: IDatabaseClient,
  params: {
    workspaceId: string;
    customPriceMonthly: number | null;
    customPriceYearly: number | null;
    currency: string;
    entitlementOverrides: EnterpriseEntitlementOverrides;
    contractNotes: string | null;
    enterprisePlanProductId: string;
    reason?: string;
  }
): Promise<{ enterpriseId: string }> {
  const [activeSub, workspace] = await Promise.all([
    getActiveSubscription(supabase, params.workspaceId),
    getWorkspaceBasic(supabase, params.workspaceId),
  ]);

  if (!activeSub) throw new AppError("No active subscription found for workspace", 404);
  if (!workspace) throw new AppError("Workspace not found", 404);

  const { monthlyPriceId, yearlyPriceId } = await resolveEnterpriseStripePrices({
    customPriceMonthly: params.customPriceMonthly,
    customPriceYearly: params.customPriceYearly,
    currency: params.currency,
    enterprisePlanProductId: params.enterprisePlanProductId,
    workspaceId: params.workspaceId,
    workspaceName: workspace.name,
  });

  const enterpriseId = await adminAssignEnterpriseSubscription(supabase, {
    workspaceId: params.workspaceId,
    subscriptionId: activeSub.id,
    customPriceMonthly: params.customPriceMonthly,
    customPriceYearly: params.customPriceYearly,
    currency: params.currency,
    stripeMonthlyPriceId: monthlyPriceId,
    stripeYearlyPriceId: yearlyPriceId,
    entitlementOverrides: params.entitlementOverrides,
    contractNotes: params.contractNotes,
    reason: params.reason,
  });

  return { enterpriseId };
}

export async function adminUpdateEnterpriseSubscriptionService(
  supabase: IDatabaseClient,
  params: {
    enterpriseId: string;
    workspaceId: string;
    customPriceMonthly?: number | null;
    customPriceYearly?: number | null;
    currency?: string;
    entitlementOverrides?: EnterpriseEntitlementOverrides;
    contractNotes?: string | null;
    enterprisePlanProductId?: string;
    reason?: string;
  }
): Promise<void> {
  let newMonthlyPriceId: string | undefined;
  let newYearlyPriceId: string | undefined;

  if (
    params.enterprisePlanProductId &&
    params.currency &&
    (params.customPriceMonthly !== undefined || params.customPriceYearly !== undefined)
  ) {
    const workspace = await getWorkspaceBasic(supabase, params.workspaceId);
    if (!workspace) throw new AppError("Workspace not found", 404);

    if (params.customPriceMonthly !== undefined && params.customPriceMonthly !== null) {
      newMonthlyPriceId = await createEnterpriseStripePrice({
        stripeProductId: params.enterprisePlanProductId,
        unitAmount: params.customPriceMonthly,
        currency: params.currency,
        interval: "month",
        workspaceId: params.workspaceId,
        workspaceName: workspace.name,
      });
    }

    if (params.customPriceYearly !== undefined && params.customPriceYearly !== null) {
      newYearlyPriceId = await createEnterpriseStripePrice({
        stripeProductId: params.enterprisePlanProductId,
        unitAmount: params.customPriceYearly,
        currency: params.currency,
        interval: "year",
        workspaceId: params.workspaceId,
        workspaceName: workspace.name,
      });
    }
  }

  await adminUpdateEnterpriseSubscription(supabase, {
    enterpriseId: params.enterpriseId,
    customPriceMonthly: params.customPriceMonthly,
    customPriceYearly: params.customPriceYearly,
    stripeMonthlyPriceId: newMonthlyPriceId,
    stripeYearlyPriceId: newYearlyPriceId,
    entitlementOverrides: params.entitlementOverrides,
    contractNotes: params.contractNotes,
    reason: params.reason,
  });
}

export async function adminRemoveEnterpriseSubscriptionService(
  supabase: IDatabaseClient,
  enterpriseId: string,
  reason?: string
): Promise<void> {
  return adminRemoveEnterpriseSubscription(supabase, enterpriseId, reason);
}

export async function getWorkspaceEnterpriseSubscriptionService(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<EnterpriseSubscription | null> {
  return getEnterpriseSubscriptionByWorkspace(supabase, workspaceId);
}

export async function syncEnterpriseStripePriceIdsService(
  supabase: IDatabaseClient,
  workspaceId: string,
  stripeMonthlyPriceId: string | null,
  stripeYearlyPriceId: string | null
): Promise<void> {
  return updateEnterpriseStripePriceIds(
    supabase,
    workspaceId,
    stripeMonthlyPriceId,
    stripeYearlyPriceId
  );
}
