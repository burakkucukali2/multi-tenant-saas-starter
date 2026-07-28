import type { EnterpriseSubscriptionWithMeta, EnterpriseEntitlementOverrides } from "@modules/enterprise/types";
import type { EnterpriseFormValues } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.schema";
import { DEFAULT_CURRENCY } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.constants";

export function parseOverrides(raw: string): EnterpriseEntitlementOverrides | null {
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return parsed as EnterpriseEntitlementOverrides;
  } catch {
    return null;
  }
}

export function getDefaultValues(editing: EnterpriseSubscriptionWithMeta | null): EnterpriseFormValues {
  if (editing) {
    return {
      workspaceId: "",
      subscriptionId: "",
      customPriceMonthly: editing.custom_price_monthly?.toString() ?? "",
      customPriceYearly: editing.custom_price_yearly?.toString() ?? "",
      currency: editing.currency || DEFAULT_CURRENCY,
      overridesRaw: editing.entitlement_overrides ? JSON.stringify(editing.entitlement_overrides, null, 2) : "",
      contractNotes: editing.contract_notes ?? "",
      reason: "",
    };
  }

  return {
    workspaceId: "",
    subscriptionId: "",
    customPriceMonthly: "",
    customPriceYearly: "",
    currency: DEFAULT_CURRENCY,
    overridesRaw: "",
    contractNotes: "",
    reason: "",
  };
}

export function buildPayload(
  values: EnterpriseFormValues,
  enterprisePlanProductId: string
) {
  const overrides = parseOverrides(values.overridesRaw);
  
  return {
    customPriceMonthly: values.customPriceMonthly ? parseInt(values.customPriceMonthly, 10) : null,
    customPriceYearly: values.customPriceYearly ? parseInt(values.customPriceYearly, 10) : null,
    currency: values.currency,
    entitlementOverrides: overrides ?? {},
    contractNotes: values.contractNotes?.trim() || null,
    enterprisePlanProductId,
    reason: values.reason?.trim() || undefined,
  };
}
