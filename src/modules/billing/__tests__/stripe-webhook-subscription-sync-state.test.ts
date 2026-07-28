import {
  buildSubscriptionDeletedPatch,
  computeSubscriptionUpdatedWebhookPatch,
  isEnterpriseCustomPrice,
  mapStripeSubscriptionStatusToAppRow,
  resolveDeletedSubscriptionStatus,
} from "@modules/billing/webhook/stripe-webhook-subscription-sync-state";
import type Stripe from "stripe";

const period = {
  current_period_start: "2024-01-01T00:00:00Z",
  current_period_end: "2024-02-01T00:00:00Z",
};

function baseExistingRow(overrides: Partial<Parameters<typeof computeSubscriptionUpdatedWebhookPatch>[0]["existingRow"]> = {}) {
  return {
    pending_upgrade_plan_id: null as string | null,
    pending_upgrade_invoice_id: null as string | null,
    plan_id: "plan-starter",
    billing_interval: "month" as string | null,
    status: "active",
    ...overrides,
  };
}

describe("mapStripeSubscriptionStatusToAppRow", () => {
  it("maps canceled at period end to expired", () => {
    expect(mapStripeSubscriptionStatusToAppRow("canceled", true)).toBe("expired");
  });

  it("maps canceled without period end flag to canceled", () => {
    expect(mapStripeSubscriptionStatusToAppRow("canceled", false)).toBe("canceled");
  });

  it("passes through unpaid", () => {
    expect(mapStripeSubscriptionStatusToAppRow("unpaid", false)).toBe("unpaid");
  });
});

describe("resolveDeletedSubscriptionStatus", () => {
  it("returns expired when DB or Stripe scheduled cancel at period end", () => {
    expect(
      resolveDeletedSubscriptionStatus({
        dbCancelAtPeriodEnd: true,
        stripeCancelAtPeriodEnd: false,
      })
    ).toBe("expired");
    expect(
      resolveDeletedSubscriptionStatus({
        dbCancelAtPeriodEnd: false,
        stripeCancelAtPeriodEnd: true,
      })
    ).toBe("expired");
  });

  it("returns canceled otherwise", () => {
    expect(
      resolveDeletedSubscriptionStatus({
        dbCancelAtPeriodEnd: false,
        stripeCancelAtPeriodEnd: false,
      })
    ).toBe("canceled");
  });
});

describe("buildSubscriptionDeletedPatch", () => {
  it("includes scheduled field clears", () => {
    expect(buildSubscriptionDeletedPatch("canceled")).toEqual({
      status: "canceled",
      scheduled_plan_id: null,
      scheduled_interval: null,
      scheduled_change_at: null,
      cancel_at_period_end: false,
    });
  });
});

describe("isEnterpriseCustomPrice", () => {
  it("detects enterprise metadata", () => {
    expect(
      isEnterpriseCustomPrice({ metadata: { enterprise: "true" } } as unknown as Stripe.Price)
    ).toBe(true);
    expect(
      isEnterpriseCustomPrice({ metadata: { enterprise: "false" } } as unknown as Stripe.Price)
    ).toBe(false);
  });
});

describe("computeSubscriptionUpdatedWebhookPatch", () => {
  it("omits status when DB is upgrade_pending and Stripe is not active", () => {
    const patch = computeSubscriptionUpdatedWebhookPatch({
      existingRow: baseExistingRow({
        status: "upgrade_pending",
        pending_upgrade_plan_id: "plan-pro",
        pending_upgrade_invoice_id: "inv_upgrade",
      }),
      subscription: {
        status: "past_due",
        cancel_at_period_end: false,
        trial_end: null,
        metadata: {},
      } as unknown as Stripe.Subscription,
      period,
      stripePriceId: "price_pro",
      item: {
        price: { id: "price_pro", recurring: { interval: "month" }, metadata: {} },
      } as unknown as Stripe.SubscriptionItem,
      planFromStripePrice: { id: "plan-from-price" },
    });
    expect(patch.status).toBeUndefined();
    expect(patch.pending_upgrade_plan_id).toBeUndefined();
  });

  it("activates pending upgrade when Stripe is active", () => {
    const patch = computeSubscriptionUpdatedWebhookPatch({
      existingRow: baseExistingRow({
        status: "upgrade_pending",
        pending_upgrade_plan_id: "plan-pro",
        pending_upgrade_invoice_id: "inv_upgrade",
      }),
      subscription: {
        status: "active",
        cancel_at_period_end: false,
        trial_end: null,
        metadata: {},
      } as unknown as Stripe.Subscription,
      period,
      stripePriceId: null,
      item: { price: null } as unknown as Stripe.SubscriptionItem,
      planFromStripePrice: null,
    });
    expect(patch).toEqual(
      expect.objectContaining({
        status: "active",
        plan_id: "plan-pro",
        pending_upgrade_plan_id: null,
        pending_upgrade_invoice_id: null,
        grace_period_ends_at: null,
      })
    );
  });

  it("prefers metadata billing_interval over price recurring", () => {
    const patch = computeSubscriptionUpdatedWebhookPatch({
      existingRow: baseExistingRow(),
      subscription: {
        status: "active",
        cancel_at_period_end: false,
        trial_end: null,
        metadata: { billing_interval: "year" },
      } as unknown as Stripe.Subscription,
      period,
      stripePriceId: "price_m",
      item: {
        price: {
          id: "price_m",
          recurring: { interval: "month" },
          metadata: {},
        },
      } as unknown as Stripe.SubscriptionItem,
      planFromStripePrice: { id: "plan-x" },
    });
    expect(patch.billing_interval).toBe("year");
  });
});
