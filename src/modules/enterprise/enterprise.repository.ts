import type { IDatabaseClient } from "@services/interfaces/database";

import type {
  AdminListEnterpriseResult,
  EnterpriseSubscription,
  EnterpriseSubscriptionWithMeta,
} from "./types";

export async function getEnterpriseSubscriptionByWorkspace(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<EnterpriseSubscription | null> {
  const { data, error } = await supabase
    .from("enterprise_subscriptions")
    .select(
      "id, workspace_id, subscription_id, custom_price_monthly, custom_price_yearly, currency, stripe_monthly_price_id, stripe_yearly_price_id, entitlement_overrides, contract_notes, assigned_by, assigned_at, created_at, updated_at"
    )
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (error) throw error;
  return data as EnterpriseSubscription | null;
}

export async function adminGetEnterpriseSubscription(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<EnterpriseSubscriptionWithMeta | null> {
  const { data, error } = await supabase.rpc("admin_get_enterprise_subscription", {
    p_workspace_id: workspaceId,
  });

  if (error) throw error;
  return data as EnterpriseSubscriptionWithMeta | null;
}

export async function adminListEnterpriseSubscriptions(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number }
): Promise<AdminListEnterpriseResult> {
  const { data, error } = await supabase.rpc("admin_list_enterprise_subscriptions", {
    p_limit: params.limit ?? 50,
    p_offset: params.offset ?? 0,
  });

  if (error) throw error;
  const result = data as AdminListEnterpriseResult;
  return {
    total: result.total,
    enterprise_subscriptions: result.enterprise_subscriptions ?? [],
  };
}

export async function adminAssignEnterpriseSubscription(
  supabase: IDatabaseClient,
  params: {
    workspaceId: string;
    subscriptionId: string;
    customPriceMonthly: number | null;
    customPriceYearly: number | null;
    currency: string;
    stripeMonthlyPriceId: string | null;
    stripeYearlyPriceId: string | null;
    entitlementOverrides: Record<string, unknown>;
    contractNotes: string | null;
    reason?: string;
  }
): Promise<string> {
  const { data, error } = await supabase.rpc("admin_assign_enterprise_subscription", {
    p_workspace_id: params.workspaceId,
    p_subscription_id: params.subscriptionId,
    p_custom_price_monthly: params.customPriceMonthly,
    p_custom_price_yearly: params.customPriceYearly,
    p_currency: params.currency,
    p_stripe_monthly_price_id: params.stripeMonthlyPriceId,
    p_stripe_yearly_price_id: params.stripeYearlyPriceId,
    p_entitlement_overrides: params.entitlementOverrides,
    p_contract_notes: params.contractNotes,
    p_reason: params.reason ?? null,
  });

  if (error) throw error;
  return data as string;
}

export async function adminUpdateEnterpriseSubscription(
  supabase: IDatabaseClient,
  params: {
    enterpriseId: string;
    customPriceMonthly?: number | null;
    customPriceYearly?: number | null;
    stripeMonthlyPriceId?: string | null;
    stripeYearlyPriceId?: string | null;
    entitlementOverrides?: Record<string, unknown>;
    contractNotes?: string | null;
    reason?: string;
  }
): Promise<void> {
  const { error } = await supabase.rpc("admin_update_enterprise_subscription", {
    p_enterprise_id: params.enterpriseId,
    p_custom_price_monthly: params.customPriceMonthly ?? null,
    p_custom_price_yearly: params.customPriceYearly ?? null,
    p_stripe_monthly_price_id: params.stripeMonthlyPriceId ?? null,
    p_stripe_yearly_price_id: params.stripeYearlyPriceId ?? null,
    p_entitlement_overrides: params.entitlementOverrides ?? null,
    p_contract_notes: params.contractNotes ?? null,
    p_reason: params.reason ?? null,
  });

  if (error) throw error;
}

export async function adminRemoveEnterpriseSubscription(
  supabase: IDatabaseClient,
  enterpriseId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_remove_enterprise_subscription", {
    p_enterprise_id: enterpriseId,
    p_reason: reason ?? null,
  });

  if (error) throw error;
}

export async function updateEnterpriseStripePriceIds(
  supabase: IDatabaseClient,
  workspaceId: string,
  stripeMonthlyPriceId: string | null,
  stripeYearlyPriceId: string | null
): Promise<void> {
  const { error } = await supabase
    .from("enterprise_subscriptions")
    .update({
      stripe_monthly_price_id: stripeMonthlyPriceId,
      stripe_yearly_price_id: stripeYearlyPriceId,
      updated_at: new Date().toISOString(),
    })
    .eq("workspace_id", workspaceId);

  if (error) throw error;
}
