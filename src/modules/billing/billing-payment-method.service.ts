import { AppError } from "@lib/app-error";
import { assertWorkspacePermission } from "@lib/rbac/workspace-authorization";
import type { Role } from "@lib/rbac/types";
import type { User } from "@lib/server/types";
import { stripe } from "@lib/stripe/client";
import {
  clearSubscriptionPaymentFailure,
  getActiveSubscription,
  getMembershipRole,
  getWorkspaceBasic,
  recordSubscriptionPaymentFailure,
  updateSubscriptionPaymentMethod,
} from "@modules/billing/billing.repository";
import type { SavedPaymentMethod } from "@modules/billing/types";
import type { IDatabaseClient } from "@services/interfaces/database";
import type Stripe from "stripe";

async function requireWorkspaceSubscription(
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
  return subscription;
}

function mapCardPaymentMethod(
  paymentMethod: Stripe.PaymentMethod,
  defaultPaymentMethodId: string | null
): SavedPaymentMethod | null {
  if (paymentMethod.type !== "card" || !paymentMethod.card) {
    return null;
  }

  return {
    id: paymentMethod.id,
    brand: paymentMethod.card.brand,
    last4: paymentMethod.card.last4,
    expMonth: paymentMethod.card.exp_month,
    expYear: paymentMethod.card.exp_year,
    isDefault: paymentMethod.id === defaultPaymentMethodId,
  };
}

async function getCustomerDefaultPaymentMethodId(customerId: string): Promise<string | null> {
  const customer = await stripe.customers.retrieve(customerId);
  if (customer.deleted) {
    return null;
  }

  const defaultPaymentMethod = customer.invoice_settings?.default_payment_method;
  if (!defaultPaymentMethod) {
    return null;
  }

  return typeof defaultPaymentMethod === "string"
    ? defaultPaymentMethod
    : defaultPaymentMethod.id;
}

async function assertPaymentMethodOwnedByCustomer(
  customerId: string,
  paymentMethodId: string
): Promise<Stripe.PaymentMethod> {
  const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
  if (paymentMethod.customer !== customerId) {
    throw new AppError("Payment method not found", 404);
  }
  return paymentMethod;
}

export async function listPaymentMethodsService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string
): Promise<SavedPaymentMethod[]> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const subscription = await requireWorkspaceSubscription(supabase, workspaceId);
  const defaultPaymentMethodId = await getCustomerDefaultPaymentMethodId(
    subscription.stripe_customer_id
  );

  const paymentMethods = await stripe.paymentMethods.list({
    customer: subscription.stripe_customer_id,
    type: "card",
  });

  return paymentMethods.data
    .map((paymentMethod) => mapCardPaymentMethod(paymentMethod, defaultPaymentMethodId))
    .filter((paymentMethod): paymentMethod is SavedPaymentMethod => paymentMethod !== null);
}

export async function createSetupIntentService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string
): Promise<{ clientSecret: string }> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const subscription = await requireWorkspaceSubscription(supabase, workspaceId);

  const setupIntent = await stripe.setupIntents.create({
    customer: subscription.stripe_customer_id,
    payment_method_types: ["card"],
    usage: "off_session",
    metadata: {
      workspace_id: workspaceId,
      user_id: user.id,
    },
  });

  if (!setupIntent.client_secret) {
    throw new AppError("Failed to create setup intent", 500);
  }

  return { clientSecret: setupIntent.client_secret };
}

export async function completeSetupIntentService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  setupIntentId: string,
  setAsDefault = true
): Promise<SavedPaymentMethod> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const subscription = await requireWorkspaceSubscription(supabase, workspaceId);
  const setupIntent = await stripe.setupIntents.retrieve(setupIntentId);

  if (setupIntent.metadata?.workspace_id !== workspaceId) {
    throw new AppError("Setup intent not found", 404);
  }

  if (setupIntent.status !== "succeeded") {
    throw new AppError("Payment method setup was not completed", 400);
  }

  const paymentMethodId =
    typeof setupIntent.payment_method === "string"
      ? setupIntent.payment_method
      : setupIntent.payment_method?.id;

  if (!paymentMethodId) {
    throw new AppError("Payment method not found", 404);
  }

  await assertPaymentMethodOwnedByCustomer(subscription.stripe_customer_id, paymentMethodId);

  if (setAsDefault) {
    await setDefaultPaymentMethodService(supabase, user, workspaceId, paymentMethodId);
  }

  const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
  const defaultPaymentMethodId = await getCustomerDefaultPaymentMethodId(
    subscription.stripe_customer_id
  );
  const mapped = mapCardPaymentMethod(paymentMethod, defaultPaymentMethodId);
  if (!mapped) {
    throw new AppError("Payment method not found", 404);
  }

  return mapped;
}

export async function setDefaultPaymentMethodService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  paymentMethodId: string
): Promise<void> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const subscription = await requireWorkspaceSubscription(supabase, workspaceId);
  await assertPaymentMethodOwnedByCustomer(subscription.stripe_customer_id, paymentMethodId);

  await stripe.customers.update(subscription.stripe_customer_id, {
    invoice_settings: {
      default_payment_method: paymentMethodId,
    },
  });

  await stripe.subscriptions.update(subscription.stripe_subscription_id, {
    default_payment_method: paymentMethodId,
  });

  await updateSubscriptionPaymentMethod(
    supabase,
    subscription.stripe_subscription_id,
    paymentMethodId
  );
}

export async function removePaymentMethodService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  paymentMethodId: string
): Promise<void> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const subscription = await requireWorkspaceSubscription(supabase, workspaceId);
  await assertPaymentMethodOwnedByCustomer(subscription.stripe_customer_id, paymentMethodId);

  const defaultPaymentMethodId = await getCustomerDefaultPaymentMethodId(
    subscription.stripe_customer_id
  );
  if (defaultPaymentMethodId === paymentMethodId) {
    throw new AppError("Cannot remove the default payment method", 400);
  }

  await stripe.paymentMethods.detach(paymentMethodId);
}

export async function retryInvoicePaymentService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  invoiceId: string,
  paymentMethodId?: string
): Promise<{ status: "paid" | "requires_action" | "failed"; clientSecret?: string }> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const subscription = await requireWorkspaceSubscription(supabase, workspaceId);
  const invoice = await stripe.invoices.retrieve(invoiceId);

  if (invoice.customer !== subscription.stripe_customer_id) {
    throw new AppError("Invoice not found", 404);
  }

  const resolvedPaymentMethodId =
    paymentMethodId ??
    (await getCustomerDefaultPaymentMethodId(subscription.stripe_customer_id));

  if (!resolvedPaymentMethodId) {
    throw new AppError("No payment method available", 400);
  }

  await assertPaymentMethodOwnedByCustomer(
    subscription.stripe_customer_id,
    resolvedPaymentMethodId
  );

  if (paymentMethodId) {
    await setDefaultPaymentMethodService(supabase, user, workspaceId, paymentMethodId);
  }

  try {
    const paidInvoice = await stripe.invoices.pay(invoiceId, {
      payment_method: resolvedPaymentMethodId,
    });

    if (paidInvoice.status === "paid") {
      await clearSubscriptionPaymentFailure(supabase, subscription.stripe_subscription_id);
      return { status: "paid" };
    }
  } catch (err) {
    const stripeError = err as { code?: string; payment_intent?: Stripe.PaymentIntent | string };
    if (stripeError.code === "invoice_payment_intent_requires_action") {
      const paymentIntentId =
        typeof stripeError.payment_intent === "string"
          ? stripeError.payment_intent
          : stripeError.payment_intent?.id;
      if (paymentIntentId) {
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        if (paymentIntent.client_secret) {
          return { status: "requires_action", clientSecret: paymentIntent.client_secret };
        }
      }
    }

    await recordSubscriptionPaymentFailure(
      supabase,
      subscription.stripe_subscription_id,
      invoiceId,
      new Date().toISOString()
    );
    return { status: "failed" };
  }

  await recordSubscriptionPaymentFailure(
    supabase,
    subscription.stripe_subscription_id,
    invoiceId,
    new Date().toISOString()
  );
  return { status: "failed" };
}

export async function createBillingPortalSessionService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string
): Promise<{ url: string }> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const subscription = await requireWorkspaceSubscription(supabase, workspaceId);
  const workspace = await getWorkspaceBasic(supabase, workspaceId);
  if (!workspace) throw new AppError("Workspace not found", 404);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripe_customer_id,
    return_url: `${appUrl}/workspaces/${workspace.slug}/settings/payment-methods`,
  });

  if (!session.url) {
    throw new AppError("Failed to create billing portal session", 500);
  }

  return { url: session.url };
}

export async function syncDefaultPaymentMethodService(
  supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  paymentMethodId: string | null
): Promise<void> {
  await updateSubscriptionPaymentMethod(supabase, stripeSubscriptionId, paymentMethodId);
}

export async function syncCustomerDefaultPaymentMethodService(
  supabase: IDatabaseClient,
  stripeCustomerId: string
): Promise<void> {
  const defaultPaymentMethodId = await getCustomerDefaultPaymentMethodId(stripeCustomerId);
  const { data, error } = await supabase
    .from("subscriptions")
    .select("stripe_subscription_id")
    .eq("stripe_customer_id", stripeCustomerId)
    .maybeSingle();

  if (error) throw error;
  const stripeSubscriptionId = data?.stripe_subscription_id;
  if (typeof stripeSubscriptionId !== "string") return;

  await updateSubscriptionPaymentMethod(
    supabase,
    stripeSubscriptionId,
    defaultPaymentMethodId
  );
}

export async function ensureCheckoutDefaultPaymentMethod(
  customerId: string,
  subscriptionId: string
): Promise<void> {
  const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);
  const subscriptionDefault =
    typeof stripeSubscription.default_payment_method === "string"
      ? stripeSubscription.default_payment_method
      : stripeSubscription.default_payment_method?.id;

  if (!subscriptionDefault) {
    return;
  }

  await stripe.customers.update(customerId, {
    invoice_settings: {
      default_payment_method: subscriptionDefault,
    },
  });
}
