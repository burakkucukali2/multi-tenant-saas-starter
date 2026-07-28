import { processCheckoutSessionCompleted } from "@modules/billing/webhook/stripe-webhook-checkout-lifecycle.service";
import {
  processCustomerUpdated,
  processPaymentMethodAttached,
  processPaymentMethodUpdated,
} from "@modules/billing/webhook/stripe-webhook-customer-lifecycle.service";
import { supabase } from "@modules/billing/webhook/stripe-webhook.helpers";
import {
  processInvoiceFinalized,
  processInvoicePaid,
  processInvoicePaymentFailed,
  processInvoiceVoided,
} from "@modules/billing/webhook/stripe-webhook-invoice-payment.service";
import {
  processCustomerSubscriptionDeleted,
  processCustomerSubscriptionUpdated,
} from "@modules/billing/webhook/stripe-webhook-subscription-sync.service";
import type Stripe from "stripe";

export async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  return processCheckoutSessionCompleted(supabase, session);
}

export async function handleInvoicePaid(invoice: Stripe.Invoice) {
  return processInvoicePaid(supabase, invoice);
}

export async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  return processInvoicePaymentFailed(supabase, invoice);
}

export async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription,
  eventCreatedAt: number
) {
  return processCustomerSubscriptionUpdated(supabase, subscription, eventCreatedAt);
}

export async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription,
  eventCreatedAt: number
) {
  return processCustomerSubscriptionDeleted(supabase, subscription, eventCreatedAt);
}

export async function handlePaymentMethodAttached(paymentMethod: Stripe.PaymentMethod) {
  return processPaymentMethodAttached(supabase, paymentMethod);
}

export async function handlePaymentMethodUpdated(paymentMethod: Stripe.PaymentMethod) {
  return processPaymentMethodUpdated(supabase, paymentMethod);
}

export async function handleCustomerUpdated(customer: Stripe.Customer) {
  return processCustomerUpdated(supabase, customer);
}

export async function handleInvoiceFinalized(invoice: Stripe.Invoice) {
  return processInvoiceFinalized(invoice);
}

export async function handleInvoiceVoided(invoice: Stripe.Invoice) {
  return processInvoiceVoided(supabase, invoice);
}

export async function dispatchStripeEvent(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed":
      return handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);

    case "invoice.paid":
      return handleInvoicePaid(event.data.object as Stripe.Invoice);

    case "invoice.payment_failed":
      return handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);

    case "invoice.finalized":
      return handleInvoiceFinalized(event.data.object as Stripe.Invoice);

    case "invoice.voided":
      return handleInvoiceVoided(event.data.object as Stripe.Invoice);

    case "customer.subscription.updated":
      return handleSubscriptionUpdated(
        event.data.object as Stripe.Subscription,
        event.created
      );

    case "customer.subscription.deleted":
      return handleSubscriptionDeleted(
        event.data.object as Stripe.Subscription,
        event.created
      );

    case "payment_method.attached":
      return handlePaymentMethodAttached(event.data.object as Stripe.PaymentMethod);

    case "payment_method.updated":
      return handlePaymentMethodUpdated(event.data.object as Stripe.PaymentMethod);

    case "customer.updated":
      return handleCustomerUpdated(event.data.object as Stripe.Customer);

    default:
      return;
  }
}
