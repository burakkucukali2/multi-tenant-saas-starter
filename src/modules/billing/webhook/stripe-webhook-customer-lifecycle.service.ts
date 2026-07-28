import { syncCustomerDefaultPaymentMethodService } from "@modules/billing/billing-payment-method.service";
import type { BillingWebhookSupabase } from "@modules/billing/webhook/stripe-webhook-supabase";
import type Stripe from "stripe";

export async function processPaymentMethodAttached(
  supabase: BillingWebhookSupabase,
  paymentMethod: Stripe.PaymentMethod
) {
  const customerId =
    typeof paymentMethod.customer === "string"
      ? paymentMethod.customer
      : paymentMethod.customer?.id;

  if (!customerId) return;

  await syncCustomerDefaultPaymentMethodService(
    supabase as Parameters<typeof syncCustomerDefaultPaymentMethodService>[0],
    customerId
  );
}

export async function processPaymentMethodUpdated(
  supabase: BillingWebhookSupabase,
  paymentMethod: Stripe.PaymentMethod
) {
  return processPaymentMethodAttached(supabase, paymentMethod);
}

export async function processCustomerUpdated(
  supabase: BillingWebhookSupabase,
  customer: Stripe.Customer
) {
  if (customer.deleted) return;
  await syncCustomerDefaultPaymentMethodService(
    supabase as Parameters<typeof syncCustomerDefaultPaymentMethodService>[0],
    customer.id
  );
}
