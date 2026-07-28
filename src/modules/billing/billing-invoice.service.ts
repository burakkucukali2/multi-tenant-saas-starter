import { AppError } from "@lib/app-error";
import { assertWorkspacePermission } from "@lib/rbac/workspace-authorization";
import type { Role } from "@lib/rbac/types";
import type { User } from "@lib/server/types";
import { stripe } from "@lib/stripe/client";
import { getActiveSubscription, getMembershipRole } from "@modules/billing/billing.repository";
import type {
  InvoiceListPage,
  InvoiceStatusKey,
  UpcomingInvoicePreview,
  WorkspaceInvoice,
} from "@modules/billing/types";
import type { IDatabaseClient } from "@services/interfaces/database";
import type Stripe from "stripe";

const DEFAULT_INVOICE_LIMIT = 20;
const INVOICE_PAYMENTS_RETRIEVE_EXPAND = ["payments.data.payment.payment_intent"] as const;

function toIsoDate(unixTimestamp: number | null | undefined): string | null {
  if (!unixTimestamp) {
    return null;
  }

  return new Date(unixTimestamp * 1000).toISOString();
}

function resolveInvoiceCustomerId(customer: Stripe.Invoice["customer"]): string | null {
  if (!customer) {
    return null;
  }

  return typeof customer === "string" ? customer : customer.id;
}

function formatPaymentMethodSummary(
  paymentMethod: Stripe.PaymentMethod | null | undefined
): string | null {
  if (!paymentMethod || paymentMethod.type !== "card" || !paymentMethod.card) {
    return null;
  }

  const brand = paymentMethod.card.brand.charAt(0).toUpperCase() + paymentMethod.card.brand.slice(1);
  return `${brand} ···· ${paymentMethod.card.last4}`;
}

function resolveInvoicePayments(invoice: Stripe.Invoice): Stripe.InvoicePayment[] {
  const payments = invoice.payments;
  if (!payments || typeof payments === "string") {
    return [];
  }

  return payments.data;
}

function resolvePaymentMethodFromInvoice(invoice: Stripe.Invoice): Stripe.PaymentMethod | null {
  const payments = resolveInvoicePayments(invoice);
  if (payments.length === 0) {
    return null;
  }

  const defaultPayment = payments.find((payment) => payment.is_default) ?? payments[0];
  const paymentReference = defaultPayment.payment;
  if (!paymentReference || paymentReference.type !== "payment_intent") {
    return null;
  }

  const paymentIntent = paymentReference.payment_intent;
  if (!paymentIntent || typeof paymentIntent === "string") {
    return null;
  }

  const paymentMethod = paymentIntent.payment_method;
  if (!paymentMethod || typeof paymentMethod === "string") {
    return null;
  }

  return paymentMethod;
}

function resolvePaymentMethodSummary(invoice: Stripe.Invoice): string | null {
  return formatPaymentMethodSummary(resolvePaymentMethodFromInvoice(invoice));
}

function resolvePaymentMethodIdFromPaymentIntent(
  paymentIntent: Stripe.PaymentIntent | string | null | undefined
): string | null {
  if (!paymentIntent || typeof paymentIntent === "string") {
    return null;
  }

  const paymentMethodRef = paymentIntent.payment_method;
  if (!paymentMethodRef) {
    return null;
  }

  return typeof paymentMethodRef === "string" ? paymentMethodRef : paymentMethodRef.id;
}

function resolvePaymentMethodIdFromInvoice(invoice: Stripe.Invoice): string | null {
  const paymentMethod = resolvePaymentMethodFromInvoice(invoice);
  if (paymentMethod) {
    return paymentMethod.id;
  }

  const payments = resolveInvoicePayments(invoice);
  if (payments.length === 0) {
    return null;
  }

  const defaultPayment = payments.find((payment) => payment.is_default) ?? payments[0];
  const paymentReference = defaultPayment.payment;
  if (!paymentReference || paymentReference.type !== "payment_intent") {
    return null;
  }

  const paymentIntent = paymentReference.payment_intent;
  return resolvePaymentMethodIdFromPaymentIntent(paymentIntent);
}

async function resolvePaymentMethodIdForInvoice(
  invoice: Stripe.Invoice,
  paymentIntentCache: Map<string, Stripe.PaymentIntent>
): Promise<string | null> {
  const paymentMethodId = resolvePaymentMethodIdFromInvoice(invoice);
  if (paymentMethodId) {
    return paymentMethodId;
  }

  const payments = resolveInvoicePayments(invoice);
  if (payments.length === 0) {
    return null;
  }

  const defaultPayment = payments.find((payment) => payment.is_default) ?? payments[0];
  const paymentReference = defaultPayment.payment;
  if (!paymentReference || paymentReference.type !== "payment_intent") {
    return null;
  }

  const paymentIntentRef = paymentReference.payment_intent;
  if (!paymentIntentRef || typeof paymentIntentRef !== "string") {
    return null;
  }

  const cachedPaymentIntent = paymentIntentCache.get(paymentIntentRef);
  if (cachedPaymentIntent) {
    return resolvePaymentMethodIdFromPaymentIntent(cachedPaymentIntent);
  }

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentRef);
  paymentIntentCache.set(paymentIntentRef, paymentIntent);
  return resolvePaymentMethodIdFromPaymentIntent(paymentIntent);
}

async function resolvePaymentMethodSummaryForInvoice(
  invoice: Stripe.Invoice,
  paymentMethodCache: Map<string, Stripe.PaymentMethod>,
  paymentIntentCache: Map<string, Stripe.PaymentIntent>
): Promise<string | null> {
  const embeddedSummary = resolvePaymentMethodSummary(invoice);
  if (embeddedSummary) {
    return embeddedSummary;
  }

  const paymentMethodId = await resolvePaymentMethodIdForInvoice(invoice, paymentIntentCache);
  if (!paymentMethodId) {
    return null;
  }

  const cachedPaymentMethod = paymentMethodCache.get(paymentMethodId);
  if (cachedPaymentMethod) {
    return formatPaymentMethodSummary(cachedPaymentMethod);
  }

  const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
  paymentMethodCache.set(paymentMethodId, paymentMethod);
  return formatPaymentMethodSummary(paymentMethod);
}

async function mapStripeInvoiceWithPaymentSummary(
  invoice: Stripe.Invoice,
  paymentMethodCache: Map<string, Stripe.PaymentMethod>,
  paymentIntentCache: Map<string, Stripe.PaymentIntent>
): Promise<WorkspaceInvoice> {
  const mapped = mapStripeInvoice(invoice);
  if (mapped.paymentMethodSummary) {
    return mapped;
  }

  const paymentMethodSummary = await resolvePaymentMethodSummaryForInvoice(
    invoice,
    paymentMethodCache,
    paymentIntentCache
  );

  if (!paymentMethodSummary) {
    return mapped;
  }

  return {
    ...mapped,
    paymentMethodSummary,
  };
}

export function mapInvoiceStatus(invoice: Stripe.Invoice): InvoiceStatusKey {
  const refundedAmount = invoice.post_payment_credit_notes_amount ?? 0;

  if (invoice.status === "paid" && refundedAmount > 0) {
    return "refunded";
  }

  if (invoice.status === "open" && (invoice.attempt_count ?? 0) > 0) {
    return "failed";
  }

  if (invoice.status === "paid") return "paid";
  if (invoice.status === "open") return "open";
  if (invoice.status === "draft") return "draft";
  if (invoice.status === "void") return "void";
  if (invoice.status === "uncollectible") return "uncollectible";

  return "open";
}

export function mapStripeInvoice(invoice: Stripe.Invoice): WorkspaceInvoice {
  const status = mapInvoiceStatus(invoice);

  return {
    id: invoice.id,
    number: invoice.number,
    status,
    amountDue: invoice.amount_due,
    amountPaid: invoice.amount_paid,
    currency: invoice.currency,
    createdAt: toIsoDate(invoice.created) ?? new Date(0).toISOString(),
    periodStart: toIsoDate(invoice.period_start),
    periodEnd: toIsoDate(invoice.period_end),
    hostedInvoiceUrl: invoice.hosted_invoice_url ?? null,
    invoicePdf: invoice.invoice_pdf ?? null,
    paymentMethodSummary: resolvePaymentMethodSummary(invoice),
    canRetry: status === "failed" || (status === "open" && invoice.amount_due > 0),
  };
}

async function requireBillingManager(
  supabase: IDatabaseClient,
  userId: string,
  workspaceId: string
) {
  const membership = await getMembershipRole(supabase, userId, workspaceId);
  if (!membership) {
    throw new AppError("Forbidden", 403);
  }

  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  return membership;
}

async function requireWorkspaceCustomer(
  supabase: IDatabaseClient,
  workspaceId: string
) {
  const subscription = await getActiveSubscription(supabase, workspaceId);
  if (!subscription) {
    throw new AppError("No active subscription found", 404);
  }

  if (!subscription.stripe_customer_id) {
    throw new AppError("Stripe customer not found", 404);
  }

  return {
    subscription,
    customerId: subscription.stripe_customer_id,
  };
}

async function assertInvoiceOwnedByCustomer(
  invoiceId: string,
  customerId: string
): Promise<Stripe.Invoice> {
  const invoice = await stripe.invoices.retrieve(invoiceId, {
    expand: [...INVOICE_PAYMENTS_RETRIEVE_EXPAND],
  });

  if (resolveInvoiceCustomerId(invoice.customer) !== customerId) {
    throw new AppError("Invoice not found", 404);
  }

  return invoice;
}

export async function listWorkspaceInvoicesService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  input: { limit?: number; startingAfter?: string }
): Promise<InvoiceListPage> {
  await requireBillingManager(supabase, user.id, workspaceId);
  const { customerId } = await requireWorkspaceCustomer(supabase, workspaceId);
  const limit = input.limit ?? DEFAULT_INVOICE_LIMIT;

  const invoices = await stripe.invoices.list({
    customer: customerId,
    limit,
    starting_after: input.startingAfter,
  });
  const paymentMethodCache = new Map<string, Stripe.PaymentMethod>();
  const paymentIntentCache = new Map<string, Stripe.PaymentIntent>();

  return {
    invoices: await Promise.all(
      invoices.data.map((invoice) =>
        mapStripeInvoiceWithPaymentSummary(invoice, paymentMethodCache, paymentIntentCache)
      )
    ),
    hasMore: invoices.has_more,
    nextStartingAfter:
      invoices.has_more && invoices.data.length > 0
        ? invoices.data[invoices.data.length - 1]?.id ?? null
        : null,
  };
}

export async function getWorkspaceInvoiceService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  invoiceId: string
): Promise<WorkspaceInvoice> {
  await requireBillingManager(supabase, user.id, workspaceId);
  const { customerId } = await requireWorkspaceCustomer(supabase, workspaceId);
  const invoice = await assertInvoiceOwnedByCustomer(invoiceId, customerId);
  return mapStripeInvoiceWithPaymentSummary(invoice, new Map(), new Map());
}

export async function getInvoiceHostedUrlService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  invoiceId: string
): Promise<string> {
  await requireBillingManager(supabase, user.id, workspaceId);
  const { customerId } = await requireWorkspaceCustomer(supabase, workspaceId);
  const invoice = await assertInvoiceOwnedByCustomer(invoiceId, customerId);

  if (!invoice.hosted_invoice_url) {
    throw new AppError("Invoice payment URL not available", 404);
  }

  return invoice.hosted_invoice_url;
}

export async function getUpcomingInvoicePreviewService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string
): Promise<UpcomingInvoicePreview | null> {
  await requireBillingManager(supabase, user.id, workspaceId);
  const { subscription, customerId } = await requireWorkspaceCustomer(supabase, workspaceId);

  try {
    const preview = await stripe.invoices.createPreview({
      customer: customerId,
      subscription: subscription.stripe_subscription_id,
    });

    return {
      amountDue: preview.amount_due,
      currency: preview.currency,
      dueAt: toIsoDate(preview.due_date ?? preview.next_payment_attempt),
    };
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "invoice_upcoming_none") {
      return null;
    }

    throw err;
  }
}
