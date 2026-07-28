export function buildInvoicePaidPendingUpgradeActivationPatch(input: {
  pendingPlanId: string;
  billingInterval: string;
  period: { current_period_start: string; current_period_end: string };
}): Record<string, unknown> {
  return {
    status: "active",
    plan_id: input.pendingPlanId,
    billing_interval: input.billingInterval,
    pending_upgrade_plan_id: null,
    pending_upgrade_invoice_id: null,
    grace_period_ends_at: null,
    last_failed_invoice_id: null,
    last_payment_failed_at: null,
    ...input.period,
  };
}

export function buildInvoicePaidRegularActivePatch(period: {
  current_period_start: string;
  current_period_end: string;
}): Record<string, unknown> {
  return {
    status: "active",
    grace_period_ends_at: null,
    last_failed_invoice_id: null,
    last_payment_failed_at: null,
    ...period,
  };
}

export function buildInvoicePaymentFailedPendingUpgradeRollbackPatch(input: {
  invoiceId: string;
  metadata: Record<string, unknown>;
  previousPlanId: string | null;
  previousInterval: "month" | "year" | null;
}): Record<string, unknown> {
  const clearedMetadata = {
    ...input.metadata,
    pre_upgrade_plan_id: null,
    pre_upgrade_billing_interval: null,
  };
  return {
    status: "active",
    pending_upgrade_plan_id: null,
    pending_upgrade_invoice_id: null,
    last_failed_invoice_id: input.invoiceId,
    last_payment_failed_at: new Date().toISOString(),
    metadata: clearedMetadata,
    ...(input.previousPlanId ? { plan_id: input.previousPlanId } : {}),
    ...(input.previousInterval ? { billing_interval: input.previousInterval } : {}),
  };
}

export function buildInvoicePaymentFailedPastDuePatch(input: {
  invoiceId: string;
  gracePeriodEnd: string;
}): Record<string, unknown> {
  return {
    status: "past_due",
    grace_period_ends_at: input.gracePeriodEnd,
    last_failed_invoice_id: input.invoiceId,
    last_payment_failed_at: new Date().toISOString(),
  };
}

export function buildInvoiceVoidedClearsPendingUpgradePatch(): Record<string, unknown> {
  return {
    pending_upgrade_invoice_id: null,
    pending_upgrade_plan_id: null,
    status: "active",
  };
}
