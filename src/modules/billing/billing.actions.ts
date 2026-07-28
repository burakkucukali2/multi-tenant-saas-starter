"use server";

import { requirePermission } from "@lib/rbac";
import type { Role } from "@lib/rbac/types";
import { createRequestContext } from "@lib/server/context";
import { getActiveSubscription } from "@modules/billing/billing.repository";
import {
  cancelSubscriptionService,
  downgradeSubscriptionService,
  previewUpgradeProrationService,
  resumeSubscriptionService,
  upgradeSubscriptionService,
} from "@modules/billing/billing-plan-change.service";
import type { ProrationPreview } from "@modules/billing/billing-plan-change.service";
import {
  createCheckoutSessionService,
  getActivePlansService,
  getBillingSettingsService,
} from "@modules/billing/billing.service";
import {
  getInvoiceHostedUrlService,
  getUpcomingInvoicePreviewService,
  getWorkspaceInvoiceService,
  listWorkspaceInvoicesService,
} from "@modules/billing/billing-invoice.service";
import {
  completeSetupIntentService,
  createBillingPortalSessionService,
  createSetupIntentService,
  listPaymentMethodsService,
  removePaymentMethodService,
  retryInvoicePaymentService,
  setDefaultPaymentMethodService,
} from "@modules/billing/billing-payment-method.service";
import type {
  AppliedPromo,
  InvoiceListPage,
  Plan,
  SavedPaymentMethod,
  Subscription,
  UpcomingInvoicePreview,
  WorkspaceInvoice,
} from "@modules/billing/types";
import { invoiceIdSchema, listInvoicesSchema } from "@modules/billing/schema/invoice.schema";
import { validatePromoCode } from "@modules/promo/promo.service";
import { getUserWorkspaces } from "@modules/workspace/workspace.repository";
import { createServiceRoleDatabaseClient } from "@services/index";

export type PublicPricingData = {
  plans: Plan[];
  yearlyDiscountPercentage: number | null;
};

export async function getPublicPricingDataAction(): Promise<PublicPricingData> {
  try {
    const supabase = createServiceRoleDatabaseClient();
    const [plans, billingSettings] = await Promise.all([
      getActivePlansService(supabase),
      getBillingSettingsService(supabase),
    ]);

    return {
      plans,
      yearlyDiscountPercentage: billingSettings.yearly_discount_percentage,
    };
  } catch {
    return { plans: [], yearlyDiscountPercentage: null };
  }
}

export async function getUserActivePlanIdAction(): Promise<string | null> {
  try {
    const { supabase, user } = await createRequestContext();
    const workspaces = await getUserWorkspaces(supabase, user.id);
    if (workspaces.length === 0) return null;
    const subscription = await getActiveSubscription(supabase, workspaces[0].id);
    return subscription?.plan_id ?? null;
  } catch {
    return null;
  }
}

export async function getUserDefaultWorkspaceSlugAction(): Promise<string | null> {
  try {
    const { supabase, user } = await createRequestContext();
    const workspaces = await getUserWorkspaces(supabase, user.id);
    if (workspaces.length === 0) return null;
    return workspaces[0].slug;
  } catch {
    return null;
  }
}

export type ValidatePromoResult =
  | { valid: false; reason: string }
  | { valid: true; promo: AppliedPromo };

export async function validatePromoCodeAction(
  workspaceId: string,
  code: string
): Promise<ValidatePromoResult> {
  const { supabase } = await createRequestContext();

  const result = await validatePromoCode(supabase, code.trim().toUpperCase(), workspaceId);

  if (!result.valid) {
    return { valid: false, reason: result.reason };
  }

  const { discount_type, discount_value } = result.promoCode;

  const discountLabel =
    discount_type === "percentage"
      ? `${discount_value}% off applied`
      : `$${(discount_value / 100).toFixed(2)} off applied`;

  return {
    valid: true,
    promo: { code: code.trim().toUpperCase(), discount_type, discount_value, discountLabel },
  };
}

export async function createCheckoutSessionAction(
  workspaceId: string,
  planId: string,
  promoCode?: string,
  billingInterval?: "month" | "year"
): Promise<{ url: string }> {
  const { supabase, user } = await createRequestContext();

  const url = await createCheckoutSessionService(
    supabase,
    user,
    workspaceId,
    planId,
    promoCode,
    billingInterval
  );

  return { url };
}

export async function previewUpgradeProrationAction(
  workspaceSlug: string,
  targetPlanId: string,
  billingInterval?: "month" | "year"
): Promise<ProrationPreview> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return previewUpgradeProrationService(
    supabase,
    user,
    membership.workspace.id,
    targetPlanId,
    billingInterval
  );
}

export async function getInvoicePaymentUrlAction(
  workspaceSlug: string,
  invoiceId: string
): Promise<{ url: string }> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");
  const parsed = invoiceIdSchema.parse({ invoiceId });
  const url = await getInvoiceHostedUrlService(
    supabase,
    user,
    membership.workspace.id,
    parsed.invoiceId
  );
  return { url };
}

export async function listWorkspaceInvoicesAction(
  workspaceSlug: string,
  input?: { limit?: number; startingAfter?: string }
): Promise<InvoiceListPage> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");
  const parsed = listInvoicesSchema.parse(input ?? {});
  return listWorkspaceInvoicesService(supabase, user, membership.workspace.id, parsed);
}

export async function getWorkspaceInvoiceAction(
  workspaceSlug: string,
  invoiceId: string
): Promise<WorkspaceInvoice> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");
  const parsed = invoiceIdSchema.parse({ invoiceId });
  return getWorkspaceInvoiceService(
    supabase,
    user,
    membership.workspace.id,
    parsed.invoiceId
  );
}

export async function getUpcomingInvoicePreviewAction(
  workspaceSlug: string
): Promise<UpcomingInvoicePreview | null> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");
  return getUpcomingInvoicePreviewService(supabase, user, membership.workspace.id);
}

export async function upgradeSubscriptionAction(
  workspaceSlug: string,
  targetPlanId: string,
  billingInterval?: "month" | "year",
  paymentMethodId?: string
): Promise<{ pendingInvoiceId: string; paid: boolean }> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return upgradeSubscriptionService(
    supabase,
    user,
    membership.workspace.id,
    targetPlanId,
    billingInterval,
    paymentMethodId
  );
}

export async function downgradeSubscriptionAction(
  workspaceSlug: string,
  targetPlanId: string,
  billingInterval?: "month" | "year"
): Promise<{ scheduledAt: string; subscription: Subscription }> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return downgradeSubscriptionService(
    supabase,
    user,
    membership.workspace.id,
    targetPlanId,
    billingInterval
  );
}

export async function cancelSubscriptionAction(
  workspaceSlug: string
): Promise<{ cancelAtPeriodEnd: boolean; subscription: Subscription }> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return cancelSubscriptionService(supabase, user, membership.workspace.id);
}

export async function resumeSubscriptionAction(
  workspaceSlug: string
): Promise<{ subscription: Subscription }> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return resumeSubscriptionService(supabase, user, membership.workspace.id);
}

export async function listPaymentMethodsAction(
  workspaceSlug: string
): Promise<SavedPaymentMethod[]> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return listPaymentMethodsService(supabase, user, membership.workspace.id);
}

export async function createSetupIntentAction(
  workspaceSlug: string
): Promise<{ clientSecret: string }> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return createSetupIntentService(supabase, user, membership.workspace.id);
}

export async function completeSetupIntentAction(
  workspaceSlug: string,
  setupIntentId: string,
  setAsDefault?: boolean
): Promise<SavedPaymentMethod> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return completeSetupIntentService(
    supabase,
    user,
    membership.workspace.id,
    setupIntentId,
    setAsDefault
  );
}

export async function setDefaultPaymentMethodAction(
  workspaceSlug: string,
  paymentMethodId: string
): Promise<void> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return setDefaultPaymentMethodService(
    supabase,
    user,
    membership.workspace.id,
    paymentMethodId
  );
}

export async function removePaymentMethodAction(
  workspaceSlug: string,
  paymentMethodId: string
): Promise<void> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return removePaymentMethodService(supabase, user, membership.workspace.id, paymentMethodId);
}

export async function retryInvoicePaymentAction(
  workspaceSlug: string,
  invoiceId: string,
  paymentMethodId?: string
): Promise<{ status: "paid" | "requires_action" | "failed"; clientSecret?: string }> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return retryInvoicePaymentService(
    supabase,
    user,
    membership.workspace.id,
    invoiceId,
    paymentMethodId
  );
}

export async function createBillingPortalSessionAction(
  workspaceSlug: string
): Promise<{ url: string }> {
  const { supabase, user, membership } = await createRequestContext(workspaceSlug);
  requirePermission(membership.role as Role, "workspace:manageBilling");

  return createBillingPortalSessionService(supabase, user, membership.workspace.id);
}
