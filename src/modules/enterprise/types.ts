export type EnterpriseSubscription = {
  id: string;
  workspace_id: string;
  subscription_id: string;
  custom_price_monthly: number | null;
  custom_price_yearly: number | null;
  currency: string;
  stripe_monthly_price_id: string | null;
  stripe_yearly_price_id: string | null;
  entitlement_overrides: Record<string, unknown>;
  contract_notes: string | null;
  assigned_by: string | null;
  assigned_at: string;
  created_at: string;
  updated_at: string;
};

export type EnterpriseSubscriptionWithMeta = EnterpriseSubscription & {
  workspace_name: string;
  workspace_slug: string;
  subscription_status: "active" | "trialing" | "past_due" | "canceled" | "incomplete" | "upgrade_pending";
  current_period_end: string;
  billing_interval: "month" | "year" | null;
  plan_name: string;
  assigned_by_email: string | null;
};

export type EnterpriseEntitlementOverrides = {
  max_seats?: number;
  max_projects?: number;
  max_storage_gb?: number;
  analytics?: boolean;
  sso?: boolean;
  audit_logs?: boolean;
  priority_support?: boolean;
  custom_contracts?: boolean;
  [key: string]: unknown;
};

export type AdminAssignEnterpriseInput = {
  workspaceId: string;
  subscriptionId: string;
  customPriceMonthly: number | null;
  customPriceYearly: number | null;
  currency: string;
  entitlementOverrides: EnterpriseEntitlementOverrides;
  contractNotes: string | null;
  enterprisePlanProductId: string;
  reason?: string;
};

export type AdminUpdateEnterpriseInput = {
  enterpriseId: string;
  customPriceMonthly?: number | null;
  customPriceYearly?: number | null;
  currency?: string;
  entitlementOverrides?: EnterpriseEntitlementOverrides;
  contractNotes?: string | null;
  enterprisePlanProductId?: string;
  reason?: string;
};

export type AdminListEnterpriseResult = {
  total: number;
  enterprise_subscriptions: EnterpriseSubscriptionWithMeta[];
};
