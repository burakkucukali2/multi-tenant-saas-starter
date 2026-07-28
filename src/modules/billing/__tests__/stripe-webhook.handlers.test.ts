jest.mock("@lib/stripe/client", () => ({
  stripe: {
    subscriptions: { retrieve: jest.fn() },
  },
}));

jest.mock("@modules/billing/webhook/stripe-webhook.helpers", () => ({
  supabase: {
    from: jest.fn().mockReturnThis(),
    upsert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
    rpc: jest.fn().mockResolvedValue({ error: null }),
    insert: jest.fn().mockReturnThis(),
  },
  mapStripePeriod: jest.fn().mockReturnValue({
    current_period_start: "2024-01-01T00:00:00Z",
    current_period_end: "2024-02-01T00:00:00Z",
  }),
}));

jest.mock("@modules/billing/billing.repository", () => ({
  getBillingSettings: jest.fn().mockResolvedValue({ yearly_discount_percentage: null }),
  getPlanByStripePrice: jest.fn().mockResolvedValue(null),
}));

jest.mock("@modules/billing/billing-plan-change.service", () => ({
  applyScheduledDowngradeService: jest.fn(),
  getGracePeriodEnd: jest.fn().mockReturnValue("2024-02-08T00:00:00Z"),
}));

jest.mock("@modules/promo/promo.repository", () => ({
  getPromoCodeById: jest.fn(),
}));

jest.mock("@modules/referral/referral.service", () => ({
  createReferral: jest.fn(),
  markReferralConverted: jest.fn(),
}));

import {
  handleInvoicePaid,
  handleInvoicePaymentFailed,
  handleSubscriptionDeleted,
  handleSubscriptionUpdated,
} from "../webhook/stripe-webhook.handlers";
import { supabase } from "@modules/billing/webhook/stripe-webhook.helpers";
import { applyScheduledDowngradeService, getGracePeriodEnd } from "@modules/billing/billing-plan-change.service";
import { getPlanByStripePrice } from "@modules/billing/billing.repository";
import { stripe } from "@lib/stripe/client";
import type Stripe from "stripe";

const mockSupabase = supabase as jest.Mocked<typeof supabase>;
const mockApplyScheduledDowngrade = applyScheduledDowngradeService as jest.MockedFunction<
  typeof applyScheduledDowngradeService
>;
const mockGetGracePeriodEnd = getGracePeriodEnd as jest.MockedFunction<typeof getGracePeriodEnd>;
const mockStripeSubRetrieve = stripe.subscriptions.retrieve as jest.MockedFunction<
  typeof stripe.subscriptions.retrieve
>;
const mockGetPlanByStripePrice = getPlanByStripePrice as jest.MockedFunction<
  typeof getPlanByStripePrice
>;

const stripeSubBase = {
  id: "sub_stripe_1",
  status: "active",
  cancel_at_period_end: false,
  trial_end: null,
  metadata: { workspace_id: "ws-1", plan_id: "plan-pro", billing_interval: "month" },
  items: {
    data: [
      {
        id: "si-1",
        current_period_start: 1704067200,
        current_period_end: 1706745600,
      },
    ],
  },
} as unknown as Awaited<ReturnType<typeof stripe.subscriptions.retrieve>>;

function makeInvoice(
  subscriptionId: string,
  invoiceId = "inv_1",
  billingReason: Stripe.Invoice.BillingReason = "subscription_cycle"
): Stripe.Invoice {
  return {
    id: invoiceId,
    billing_reason: billingReason,
    lines: {
      data: [
        {
          period: {
            end: 1706745600,
          },
        },
      ],
    },
    parent: {
      type: "subscription_details",
      subscription_details: { subscription: subscriptionId },
    },
  } as unknown as Stripe.Invoice;
}

describe("handleInvoicePaid", () => {
  beforeEach(() => jest.clearAllMocks());

  it("skips when no subscription id and no matching row by invoice id", async () => {
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
    });

    const invoice = { id: "inv_unknown", parent: null } as unknown as Stripe.Invoice;
    await handleInvoicePaid(invoice);

    expect(mockStripeSubRetrieve).not.toHaveBeenCalled();
  });

  it("activates pending upgrade via invoice id lookup when parent is null", async () => {
    const pendingRow = {
      id: "sub-db-1",
      workspace_id: "ws-1",
      stripe_subscription_id: "sub_stripe_1",
      billing_interval: "month",
      pending_upgrade_plan_id: "plan-pro",
      pending_upgrade_invoice_id: "inv_upgrade",
      scheduled_plan_id: null,
    };

    const mockUpdate = jest.fn().mockReturnThis();

    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: pendingRow, error: null }),
    });

    mockStripeSubRetrieve.mockResolvedValueOnce(stripeSubBase);

    const invoice = { id: "inv_upgrade", parent: null } as unknown as Stripe.Invoice;
    await handleInvoicePaid(invoice);

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "active",
        plan_id: "plan-pro",
        pending_upgrade_plan_id: null,
        pending_upgrade_invoice_id: null,
      })
    );
  });

  it("activates pending upgrade when invoice matches pending_upgrade_invoice_id", async () => {
    const pendingRow = {
      id: "sub-db-1",
      workspace_id: "ws-1",
      stripe_subscription_id: "sub_stripe_1",
      billing_interval: "month",
      pending_upgrade_plan_id: "plan-pro",
      pending_upgrade_invoice_id: "inv_upgrade",
      scheduled_plan_id: null,
    };

    const mockUpdate = jest.fn().mockReturnThis();
    const mockEq = jest.fn().mockReturnThis();
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: mockEq,
      maybeSingle: jest.fn().mockResolvedValue({ data: pendingRow, error: null }),
    });

    mockStripeSubRetrieve.mockResolvedValueOnce(stripeSubBase);

    await handleInvoicePaid(makeInvoice("sub_stripe_1", "inv_upgrade"));

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "active",
        plan_id: "plan-pro",
        pending_upgrade_plan_id: null,
        pending_upgrade_invoice_id: null,
        grace_period_ends_at: null,
      })
    );
  });

  it("does not activate pending upgrade when invoice id does not match", async () => {
    const pendingRow = {
      id: "sub-db-1",
      workspace_id: "ws-1",
      stripe_subscription_id: "sub_stripe_1",
      billing_interval: "month",
      pending_upgrade_plan_id: "plan-pro",
      pending_upgrade_invoice_id: "inv_other",
      scheduled_plan_id: null,
    };

    mockStripeSubRetrieve.mockResolvedValueOnce(stripeSubBase);

    const mockUpdate = jest.fn().mockReturnThis();
    const mockEq = jest.fn().mockReturnThis();
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: mockEq,
      maybeSingle: jest.fn().mockResolvedValue({ data: pendingRow, error: null }),
    });

    await handleInvoicePaid(makeInvoice("sub_stripe_1", "inv_paid"));

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ status: "active" })
    );
    expect(mockUpdate).not.toHaveBeenCalledWith(
      expect.objectContaining({ plan_id: "plan-pro", pending_upgrade_plan_id: null })
    );
  });

  it("applies scheduled downgrade when scheduled_plan_id is set and no pending upgrade", async () => {
    mockStripeSubRetrieve.mockResolvedValueOnce(stripeSubBase);

    const rowWithSchedule = {
      id: "sub-db-1",
      workspace_id: "ws-1",
      stripe_subscription_id: "sub_stripe_1",
      pending_upgrade_plan_id: null,
      pending_upgrade_invoice_id: null,
      scheduled_plan_id: "plan-starter",
      scheduled_interval: "month",
      scheduled_change_at: "2024-02-01T00:00:00Z",
    };

    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: rowWithSchedule, error: null }),
    });

    await handleInvoicePaid(makeInvoice("sub_stripe_1", "inv_renewal"));

    expect(mockApplyScheduledDowngrade).toHaveBeenCalledWith(
      expect.anything(),
      "sub_stripe_1",
      "plan-starter",
      "month",
      expect.anything()
    );
  });

  it("does not apply scheduled downgrade on non-renewal invoices", async () => {
    mockStripeSubRetrieve.mockResolvedValueOnce(stripeSubBase);

    const rowWithSchedule = {
      id: "sub-db-1",
      workspace_id: "ws-1",
      stripe_subscription_id: "sub_stripe_1",
      pending_upgrade_plan_id: null,
      pending_upgrade_invoice_id: null,
      scheduled_plan_id: "plan-starter",
      scheduled_interval: "month",
      scheduled_change_at: "2024-02-01T00:00:00Z",
    };

    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: rowWithSchedule, error: null }),
    });

    await handleInvoicePaid(makeInvoice("sub_stripe_1", "inv_update", "subscription_update"));

    expect(mockApplyScheduledDowngrade).not.toHaveBeenCalled();
  });

  it("updates status to active and clears grace_period when no special state", async () => {
    mockStripeSubRetrieve.mockResolvedValueOnce(stripeSubBase);

    const regularRow = {
      id: "sub-db-1",
      workspace_id: "ws-1",
      stripe_subscription_id: "sub_stripe_1",
      pending_upgrade_plan_id: null,
      pending_upgrade_invoice_id: null,
      scheduled_plan_id: null,
    };

    const mockUpdate = jest.fn().mockReturnThis();
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: regularRow, error: null }),
    });

    await handleInvoicePaid(makeInvoice("sub_stripe_1", "inv_regular"));

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "active",
        grace_period_ends_at: null,
      })
    );
  });
});

describe("handleInvoicePaymentFailed", () => {
  beforeEach(() => jest.clearAllMocks());

  it("clears pending upgrade and restores active status when invoice matches", async () => {
    const pendingRow = {
      pending_upgrade_plan_id: "plan-pro",
      pending_upgrade_invoice_id: "inv_failed",
      plan_id: "plan-pro",
      billing_interval: "month",
      metadata: {
        pre_upgrade_plan_id: "plan-starter",
        pre_upgrade_billing_interval: "month",
      },
    };

    const mockUpdate = jest.fn().mockReturnThis();
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: pendingRow, error: null }),
    });

    await handleInvoicePaymentFailed(makeInvoice("sub_stripe_1", "inv_failed"));

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "active",
        plan_id: "plan-starter",
        billing_interval: "month",
        pending_upgrade_plan_id: null,
        pending_upgrade_invoice_id: null,
        last_failed_invoice_id: "inv_failed",
      })
    );
  });

  it("does not restore upgraded plan fields when pre-upgrade metadata is missing", async () => {
    const pendingRow = {
      pending_upgrade_plan_id: "plan-pro",
      pending_upgrade_invoice_id: "inv_failed",
      plan_id: "plan-pro",
      billing_interval: "year",
      metadata: {},
    };

    const mockUpdate = jest.fn().mockReturnThis();
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: pendingRow, error: null }),
    });

    await handleInvoicePaymentFailed(makeInvoice("sub_stripe_1", "inv_failed"));

    const updatePayload = mockUpdate.mock.calls[0][0] as Record<string, unknown>;
    expect(updatePayload).not.toHaveProperty("plan_id");
    expect(updatePayload).not.toHaveProperty("billing_interval");
    expect(updatePayload).toEqual(
      expect.objectContaining({
        status: "active",
        pending_upgrade_plan_id: null,
        pending_upgrade_invoice_id: null,
      })
    );
  });

  it("sets past_due and grace period for regular payment failure", async () => {
    const regularRow = {
      pending_upgrade_plan_id: null,
      pending_upgrade_invoice_id: null,
    };

    const mockUpdate = jest.fn().mockReturnThis();
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: jest.fn().mockReturnThis(),
      maybeSingle: jest.fn().mockResolvedValue({ data: regularRow, error: null }),
    });

    mockGetGracePeriodEnd.mockReturnValueOnce("2024-02-08T00:00:00Z");

    await handleInvoicePaymentFailed(makeInvoice("sub_stripe_1", "inv_regular_failed"));

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "past_due",
        grace_period_ends_at: "2024-02-08T00:00:00Z",
        last_failed_invoice_id: "inv_regular_failed",
      })
    );
  });

  it("skips when no subscription id", async () => {
    const invoice = { id: "inv_1", parent: null } as unknown as Stripe.Invoice;
    await handleInvoicePaymentFailed(invoice);
    expect(mockSupabase.from).not.toHaveBeenCalled();
  });
});

function makeSubUpdatedMock(rowData: Record<string, unknown> | null) {
  const mockUpdate = jest.fn().mockReturnThis();
  const mockEq = jest.fn().mockReturnThis();
  const mockMaybeSingle = jest.fn().mockResolvedValue({ data: rowData, error: null });
  (mockSupabase.from as jest.Mock).mockReturnValue({
    select: jest.fn().mockReturnThis(),
    update: mockUpdate,
    eq: mockEq,
    maybeSingle: mockMaybeSingle,
  });
  return mockUpdate;
}

describe("handleSubscriptionUpdated", () => {
  beforeEach(() => jest.clearAllMocks());

  it("clears grace_period_ends_at and sets status active for normal subscriptions", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "active",
      pending_upgrade_plan_id: null,
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: null,
    });

    const sub = {
      ...stripeSubBase,
      status: "active",
      metadata: { plan_id: "plan-pro", billing_interval: "month" },
    } as unknown as Stripe.Subscription;

    await handleSubscriptionUpdated(sub, 1704067200);

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "active",
        grace_period_ends_at: null,
      })
    );
  });

  it("updates plan_id from metadata when no pending upgrade", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "active",
      pending_upgrade_plan_id: null,
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: null,
    });

    const sub = {
      ...stripeSubBase,
      status: "active",
      metadata: { plan_id: "plan-pro-new", billing_interval: "year" },
    } as unknown as Stripe.Subscription;

    await handleSubscriptionUpdated(sub, 1704067200);

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        plan_id: "plan-pro-new",
        billing_interval: "year",
      })
    );
  });

  it("activates pending upgrade and clears pending fields when Stripe status is active", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "upgrade_pending",
      pending_upgrade_plan_id: "plan-pro",
      pending_upgrade_invoice_id: "inv_upgrade",
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: null,
    });

    const sub = {
      ...stripeSubBase,
      status: "active",
      metadata: {},
    } as unknown as Stripe.Subscription;

    await handleSubscriptionUpdated(sub, 1704067200);

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "active",
        plan_id: "plan-pro",
        pending_upgrade_plan_id: null,
        pending_upgrade_invoice_id: null,
        grace_period_ends_at: null,
      })
    );
  });

  it("does not update status when DB status is upgrade_pending and Stripe status is not active", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "upgrade_pending",
      pending_upgrade_plan_id: "plan-pro",
      pending_upgrade_invoice_id: "inv_upgrade",
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: null,
    });

    const sub = {
      ...stripeSubBase,
      status: "past_due",
      metadata: {},
    } as unknown as Stripe.Subscription;

    await handleSubscriptionUpdated(sub, 1704067200);

    const call = mockUpdate.mock.calls[0][0] as Record<string, unknown>;
    expect(call.status).toBeUndefined();
    expect(call.pending_upgrade_plan_id).toBeUndefined();
  });

  it("resolves plan from Stripe price ID — price takes priority over metadata", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "active",
      pending_upgrade_plan_id: null,
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: null,
    });

    mockGetPlanByStripePrice.mockResolvedValueOnce({ id: "plan-pro-from-price" });

    const sub = {
      ...stripeSubBase,
      status: "active",
      metadata: { plan_id: "plan-stale-from-metadata" },
      items: {
        data: [
          {
            id: "si-1",
            current_period_start: 1704067200,
            current_period_end: 1706745600,
            price: { id: "price_pro_monthly", recurring: { interval: "month" } },
          },
        ],
      },
    } as unknown as Stripe.Subscription;

    await handleSubscriptionUpdated(sub, 1704067200);

    expect(mockGetPlanByStripePrice).toHaveBeenCalledWith(
      expect.anything(),
      "price_pro_monthly"
    );
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ plan_id: "plan-pro-from-price" })
    );
  });

  it("falls back to metadata plan_id when price not found in DB and no pending upgrade", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "active",
      pending_upgrade_plan_id: null,
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: null,
    });

    mockGetPlanByStripePrice.mockResolvedValueOnce(null);

    const sub = {
      ...stripeSubBase,
      status: "active",
      metadata: { plan_id: "plan-from-metadata-fallback" },
      items: {
        data: [
          {
            id: "si-1",
            current_period_start: 1704067200,
            current_period_end: 1706745600,
            price: { id: "price_unknown", recurring: { interval: "month" } },
          },
        ],
      },
    } as unknown as Stripe.Subscription;

    await handleSubscriptionUpdated(sub, 1704067200);

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ plan_id: "plan-from-metadata-fallback" })
    );
  });

  it("does not update plan when no price match found and no metadata", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "active",
      pending_upgrade_plan_id: null,
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: null,
    });

    mockGetPlanByStripePrice.mockResolvedValueOnce(null);

    const sub = {
      ...stripeSubBase,
      status: "active",
      metadata: {},
      items: {
        data: [
          {
            id: "si-1",
            current_period_start: 1704067200,
            current_period_end: 1706745600,
            price: { id: "price_unknown", recurring: { interval: "month" } },
          },
        ],
      },
    } as unknown as Stripe.Subscription;

    await handleSubscriptionUpdated(sub, 1704067200);

    const call = mockUpdate.mock.calls[0][0] as Record<string, unknown>;
    expect(call.plan_id).toBeUndefined();
  });

  it("does not update plan_id from metadata when pending_upgrade_plan_id is set and Stripe is not active", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "upgrade_pending",
      pending_upgrade_plan_id: "plan-pro",
      pending_upgrade_invoice_id: "inv_upgrade",
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: null,
    });

    const sub = {
      ...stripeSubBase,
      status: "past_due",
      metadata: { plan_id: "plan-stale" },
      items: {
        data: [
          {
            id: "si-1",
            current_period_start: 1704067200,
            current_period_end: 1706745600,
            price: { id: "price_pro_monthly", recurring: { interval: "month" } },
          },
        ],
      },
    } as unknown as Stripe.Subscription;

    mockGetPlanByStripePrice.mockResolvedValueOnce({ id: "plan-pro-from-price" });

    await handleSubscriptionUpdated(sub, 1704067200);

    const call = mockUpdate.mock.calls[0][0] as Record<string, unknown>;
    expect(call.plan_id).toBeUndefined();
    expect(call.pending_upgrade_plan_id).toBeUndefined();
  });

  it("does not call no-op when DB row does not exist", async () => {
    const mockUpdate = makeSubUpdatedMock(null);

    const sub = { ...stripeSubBase } as unknown as Stripe.Subscription;
    await handleSubscriptionUpdated(sub, 1704067200);

    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("ignores stale subscription.updated after a newer event was applied", async () => {
    const mockUpdate = makeSubUpdatedMock({
      status: "canceled",
      pending_upgrade_plan_id: null,
      plan_id: "plan-starter",
      billing_interval: "month",
      metadata: { _last_stripe_event_at: 200 },
    });

    const sub = {
      ...stripeSubBase,
      status: "active",
      metadata: { plan_id: "plan-pro" },
    } as unknown as Stripe.Subscription;

    await handleSubscriptionUpdated(sub, 150);

    expect(mockUpdate).not.toHaveBeenCalled();
  });
});

describe("handleSubscriptionDeleted", () => {
  beforeEach(() => jest.clearAllMocks());

  it("sets status to expired when cancellation was scheduled at period end", async () => {
    const mockUpdate = jest.fn().mockReturnThis();
    const mockEq = jest.fn().mockReturnThis();
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: mockEq,
      maybeSingle: jest
        .fn()
        .mockResolvedValue({ data: { cancel_at_period_end: true, metadata: null }, error: null }),
    });

    const sub = { id: "sub_stripe_1", cancel_at_period_end: true } as Stripe.Subscription;
    await handleSubscriptionDeleted(sub, 200);

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "expired",
        scheduled_plan_id: null,
        scheduled_interval: null,
        scheduled_change_at: null,
        cancel_at_period_end: false,
        metadata: { _last_stripe_event_at: 200 },
      })
    );
  });

  it("sets status to canceled for immediate termination", async () => {
    const mockUpdate = jest.fn().mockReturnThis();
    const mockEq = jest.fn().mockReturnThis();
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnThis(),
      update: mockUpdate,
      eq: mockEq,
      maybeSingle: jest
        .fn()
        .mockResolvedValue({ data: { cancel_at_period_end: false, metadata: null }, error: null }),
    });

    const sub = { id: "sub_stripe_1", cancel_at_period_end: false } as Stripe.Subscription;
    await handleSubscriptionDeleted(sub, 200);

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "canceled",
        metadata: { _last_stripe_event_at: 200 },
      })
    );
  });
});
