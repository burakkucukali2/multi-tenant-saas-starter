import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";

import { stripe } from "@lib/stripe/client";
import { createServiceRoleDatabaseClient } from "@services/index";

export const supabase = createServiceRoleDatabaseClient();

export async function parseStripeEvent(req: NextRequest): Promise<Stripe.Event> {
  const rawBody = await req.arrayBuffer();
  const body = Buffer.from(rawBody);

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    throw new Error("Missing signature");
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET!;
  return stripe.webhooks.constructEvent(body, signature, secret);
}

function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  return (error as { code?: string }).code === "23505";
}

export async function tryAcquireStripeEvent(eventId: string): Promise<boolean> {
  const { error } = await supabase.from("stripe_events").insert({ id: eventId });

  if (!error) {
    return true;
  }

  if (isUniqueViolation(error)) {
    return false;
  }

  throw error;
}

export async function releaseStripeEvent(eventId: string): Promise<void> {
  const { error } = await supabase.from("stripe_events").delete().eq("id", eventId);

  if (error) {
    throw error;
  }
}

export function mapStripePeriod(item: Stripe.SubscriptionItem) {
  return {
    current_period_start: new Date(item.current_period_start * 1000).toISOString(),
    current_period_end: new Date(item.current_period_end * 1000).toISOString(),
  };
}

export function ok() {
  return NextResponse.json({ received: true });
}
