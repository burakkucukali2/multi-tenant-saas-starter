// src/app/api/billing/webhook/route.ts
import { dispatchStripeEvent } from "@modules/billing/webhook/stripe-webhook.handlers";
import {
  ok,
  parseStripeEvent,
  releaseStripeEvent,
  tryAcquireStripeEvent,
} from "@modules/billing/webhook/stripe-webhook.helpers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let event;

  try {
    event = await parseStripeEvent(req);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
  }

  const acquired = await tryAcquireStripeEvent(event.id);
  if (!acquired) return ok();

  try {
    await dispatchStripeEvent(event);
  } catch (err) {
    console.error("[STRIPE WEBHOOK ERROR]", err);

    await releaseStripeEvent(event.id);

    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return ok();
}
