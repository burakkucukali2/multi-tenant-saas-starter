import type Stripe from "stripe";

import {
  classifyPlanChange,
  isSubscriptionAutoRenew,
  shouldApplyScheduledDowngrade,
} from "@modules/billing/plan-change-direction";

describe("classifyPlanChange", () => {
  it("returns none for the same plan and interval", () => {
    expect(
      classifyPlanChange({
        currentPlanId: "plan-pro",
        currentPlanPrice: 4900,
        currentInterval: "month",
        targetPlanId: "plan-pro",
        targetPlanPrice: 4900,
        targetInterval: "month",
      })
    ).toBe("none");
  });

  it("returns upgrade for a higher-priced plan", () => {
    expect(
      classifyPlanChange({
        currentPlanId: "plan-starter",
        currentPlanPrice: 2900,
        currentInterval: "month",
        targetPlanId: "plan-pro",
        targetPlanPrice: 4900,
        targetInterval: "month",
      })
    ).toBe("upgrade");
  });

  it("returns downgrade for a lower-priced plan", () => {
    expect(
      classifyPlanChange({
        currentPlanId: "plan-pro",
        currentPlanPrice: 4900,
        currentInterval: "month",
        targetPlanId: "plan-starter",
        targetPlanPrice: 2900,
        targetInterval: "month",
      })
    ).toBe("downgrade");
  });

  it("returns upgrade when moving from monthly to yearly on the same plan", () => {
    expect(
      classifyPlanChange({
        currentPlanId: "plan-pro",
        currentPlanPrice: 4900,
        currentInterval: "month",
        targetPlanId: "plan-pro",
        targetPlanPrice: 4900,
        targetInterval: "year",
      })
    ).toBe("upgrade");
  });

  it("returns downgrade when moving from yearly to monthly on the same plan", () => {
    expect(
      classifyPlanChange({
        currentPlanId: "plan-pro",
        currentPlanPrice: 4900,
        currentInterval: "year",
        targetPlanId: "plan-pro",
        targetPlanPrice: 4900,
        targetInterval: "month",
      })
    ).toBe("downgrade");
  });
});

describe("shouldApplyScheduledDowngrade", () => {
  it("returns false for non-renewal invoices", () => {
    const invoice = {
      billing_reason: "subscription_update",
      lines: { data: [{ period: { end: 1706745600 } }] },
    } as Stripe.Invoice;

    expect(shouldApplyScheduledDowngrade(invoice, "2024-02-01T00:00:00Z")).toBe(false);
  });

  it("returns false when no scheduled change time is recorded", () => {
    const invoice = {
      billing_reason: "subscription_cycle",
      lines: { data: [{ period: { end: 1706745600 } }] },
    } as Stripe.Invoice;

    expect(shouldApplyScheduledDowngrade(invoice, null)).toBe(false);
  });

  it("returns false when the renewal period end cannot be determined", () => {
    const invoice = {
      billing_reason: "subscription_cycle",
      lines: { data: [] },
    } as unknown as Stripe.Invoice;

    expect(shouldApplyScheduledDowngrade(invoice, "2024-02-01T00:00:00Z")).toBe(false);
  });

  it("returns true for renewal invoices aligned with the scheduled change", () => {
    const invoice = {
      billing_reason: "subscription_cycle",
      lines: { data: [{ period: { end: 1706745600 } }] },
    } as Stripe.Invoice;

    expect(shouldApplyScheduledDowngrade(invoice, "2024-02-01T00:00:00Z")).toBe(true);
  });
});

describe("isSubscriptionAutoRenew", () => {
  it("returns true when cancellation is not scheduled", () => {
    expect(isSubscriptionAutoRenew(false)).toBe(true);
  });

  it("returns false when cancellation is scheduled at period end", () => {
    expect(isSubscriptionAutoRenew(true)).toBe(false);
  });
});
