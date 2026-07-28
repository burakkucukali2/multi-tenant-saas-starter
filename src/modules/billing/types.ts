export type Plan = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  name_i18n: Record<string, string> | null;
  description_i18n: Record<string, string> | null;
  billing_model: "seat_based" | "usage_based" | "credit_based" | "tier_based";
  stripe_product_id: string | null;
  stripe_price_id: string | null;
  price_amount: number | null;
  currency: string;
  interval: "month" | "year";
  features: Record<string, unknown>;
  limits: Record<string, number>;
  features_i18n: Record<string, Record<string, unknown>> | null;
  limits_i18n: Record<string, Record<string, unknown>> | null;
  yearly_discount_percentage: number | null;
};

export type Subscription = {
  id: string;
  workspace_id: string;
  plan_id: string;
  stripe_subscription_id: string;
  stripe_customer_id: string;
  status: "active" | "trialing" | "past_due" | "canceled" | "incomplete" | "upgrade_pending" | "expired" | "unpaid";
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  trial_end: string | null;
  billing_interval: "month" | "year" | null;
  scheduled_plan_id: string | null;
  scheduled_interval: "month" | "year" | null;
  scheduled_change_at: string | null;
  grace_period_ends_at: string | null;
  pending_upgrade_plan_id: string | null;
  pending_upgrade_invoice_id: string | null;
  default_stripe_payment_method_id: string | null;
  last_failed_invoice_id: string | null;
  last_payment_failed_at: string | null;
};

export type SubscriptionWithPlan = Subscription & {
  plan: Plan;
  scheduledPlan: Plan | null;
};

export type PlanChangeSummary = {
  currentPlan: Plan;
  targetPlan: Plan;
  isUpgrade: boolean;
  isDowngrade: boolean;
  effectiveDate: string | null;
  prorationAmount: number | null;
};

export type BillingData = {
  plans: Plan[];
  activeSubscription: Subscription | null;
  yearlyDiscountPercentage: number | null;
};

export type BillingSettings = {
  yearly_discount_percentage: number | null;
};

export type AppliedPromo = {
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  discountLabel: string;
};

export type SavedPaymentMethod = {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
};

export type InvoiceStatusKey =
  | "paid"
  | "open"
  | "draft"
  | "void"
  | "uncollectible"
  | "failed"
  | "refunded";

export type WorkspaceInvoice = {
  id: string;
  number: string | null;
  status: InvoiceStatusKey;
  amountDue: number;
  amountPaid: number;
  currency: string;
  createdAt: string;
  periodStart: string | null;
  periodEnd: string | null;
  hostedInvoiceUrl: string | null;
  invoicePdf: string | null;
  paymentMethodSummary: string | null;
  canRetry: boolean;
};

export type InvoiceListPage = {
  invoices: WorkspaceInvoice[];
  hasMore: boolean;
  nextStartingAfter: string | null;
};

export type UpcomingInvoicePreview = {
  amountDue: number;
  currency: string;
  dueAt: string | null;
};
