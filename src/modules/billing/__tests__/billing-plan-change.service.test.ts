import { AppError } from "@lib/app-error";
import type { User } from "@lib/server/types";

jest.mock("../billing.repository", () => ({
  getMembershipRole: jest.fn(),
  getActiveSubscription: jest.fn(),
  getPlanWithLimits: jest.fn(),
  getBillingSettings: jest.fn(),
  getWorkspaceBasic: jest.fn(),
  getPlanByStripePrice: jest.fn(),
  syncSubscription: jest.fn(),
  markSubscriptionUpgradePending: jest.fn(),
  scheduleSubscriptionDowngrade: jest.fn(),
  setSubscriptionCancelAtPeriodEnd: jest.fn(),
  resumeSubscription: jest.fn(),
  applyDowngradeToSubscription: jest.fn(),
  recordSubscriptionPaymentFailure: jest.fn(),
}));

jest.mock("../billing-payment-method.service", () => ({
  setDefaultPaymentMethodService: jest.fn(),
}));

jest.mock("@lib/rbac/workspace-authorization", () => ({
  assertWorkspacePermission: jest.fn(),
}));

jest.mock("@lib/stripe/client", () => ({
  stripe: {
    subscriptions: {
      retrieve: jest.fn(),
      update: jest.fn(),
    },
    prices: {
      create: jest.fn(),
    },
    invoices: {
      createPreview: jest.fn(),
      retrieve: jest.fn(),
      finalizeInvoice: jest.fn(),
      pay: jest.fn(),
    },
  },
}));

import {
  cancelSubscriptionService,
  downgradeSubscriptionService,
  getGracePeriodEnd,
  previewUpgradeProrationService,
  resumeSubscriptionService,
  syncSubscriptionFromStripeService,
  upgradeSubscriptionService,
} from "../billing-plan-change.service";
import { DOWNGRADE_ALREADY_SCHEDULED_CODE } from "../billing-errors";
import {
  getActiveSubscription,
  getBillingSettings,
  getMembershipRole,
  getPlanByStripePrice,
  getPlanWithLimits,
  getWorkspaceBasic,
  syncSubscription,
  scheduleSubscriptionDowngrade,
} from "../billing.repository";
import { assertWorkspacePermission } from "@lib/rbac/workspace-authorization";
import { stripe } from "@lib/stripe/client";

const mockGetMembershipRole = getMembershipRole as jest.MockedFunction<typeof getMembershipRole>;
const mockGetExistingSubscription = getActiveSubscription as jest.MockedFunction<
  typeof getActiveSubscription
>;
const mockGetPlanWithLimits = getPlanWithLimits as jest.MockedFunction<typeof getPlanWithLimits>;
const mockGetBillingSettings = getBillingSettings as jest.MockedFunction<typeof getBillingSettings>;
const mockGetWorkspaceBasic = getWorkspaceBasic as jest.MockedFunction<typeof getWorkspaceBasic>;
const mockGetPlanByStripePrice = getPlanByStripePrice as jest.MockedFunction<typeof getPlanByStripePrice>;
const mockSyncSubscription = syncSubscription as jest.MockedFunction<typeof syncSubscription>;
const mockAssertWorkspacePermission = assertWorkspacePermission as jest.MockedFunction<
  typeof assertWorkspacePermission
>;
const mockScheduleSubscriptionDowngrade = scheduleSubscriptionDowngrade as jest.MockedFunction<
  typeof scheduleSubscriptionDowngrade
>;
const mockStripeSubRetrieve = stripe.subscriptions.retrieve as jest.MockedFunction<
  typeof stripe.subscriptions.retrieve
>;
const mockStripeSubUpdate = stripe.subscriptions.update as jest.MockedFunction<
  typeof stripe.subscriptions.update
>;
const mockStripePriceCreate = stripe.prices.create as jest.MockedFunction<
  typeof stripe.prices.create
>;
const mockStripeInvoicesCreatePreview = stripe.invoices.createPreview as jest.MockedFunction<
  typeof stripe.invoices.createPreview
>;
const mockStripeInvoicesRetrieve = stripe.invoices.retrieve as jest.MockedFunction<
  typeof stripe.invoices.retrieve
>;
const mockStripeInvoicesFinalize = stripe.invoices.finalizeInvoice as jest.MockedFunction<
  typeof stripe.invoices.finalizeInvoice
>;
const mockStripeInvoicesPay = stripe.invoices.pay as jest.MockedFunction<typeof stripe.invoices.pay>;

const supabase = {
  from: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
} as unknown as Parameters<typeof upgradeSubscriptionService>[0];

const user: User = { id: "user-1", email: "user@test.com" } as User;

const starterPlan = {
  id: "plan-starter",
  name: "Starter",
  slug: "starter",
  stripe_product_id: "prod-starter",
  stripe_price_id: "price-starter",
  price_amount: 2900,
  currency: "usd",
  interval: "month" as const,
  limits: { max_seats: 5, max_projects: 10, max_storage_gb: 10 },
  features: {},
  billing_model: "seat_based" as const,
  yearly_discount_percentage: null,
};

const proPlan = {
  id: "plan-pro",
  name: "Pro",
  slug: "pro",
  stripe_product_id: "prod-pro",
  stripe_price_id: "price-pro",
  price_amount: 3900,
  currency: "usd",
  interval: "month" as const,
  limits: { max_seats: 20, max_projects: -1, max_storage_gb: 100 },
  features: { analytics: true },
  billing_model: "seat_based" as const,
  yearly_discount_percentage: null,
};

const activeSub = {
  id: "sub-1",
  workspace_id: "ws-1",
  plan_id: "plan-starter",
  stripe_subscription_id: "sub_stripe_1",
  stripe_customer_id: "cus_1",
  status: "active" as const,
  current_period_start: "2024-01-01T00:00:00Z",
  current_period_end: "2024-02-01T00:00:00Z",
  cancel_at_period_end: false,
  trial_end: null,
  billing_interval: "month" as const,
  scheduled_plan_id: null,
  scheduled_interval: null,
  scheduled_change_at: null,
  grace_period_ends_at: null,
  pending_upgrade_plan_id: null,
  pending_upgrade_invoice_id: null,
  default_stripe_payment_method_id: null,
  last_failed_invoice_id: null,
  last_payment_failed_at: null,
};

const stripeSubMock = {
  id: "sub_stripe_1",
  status: "active",
  customer: "cus_1",
  cancel_at_period_end: false,
  trial_end: null,
  metadata: { workspace_id: "ws-1", plan_id: "plan-starter", billing_interval: "month" },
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

const stripeUpdatedSubMock = {
  ...stripeSubMock,
  latest_invoice: "inv_pending_1",
} as unknown as Awaited<ReturnType<typeof stripe.subscriptions.update>>;

describe("upgradeSubscriptionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAssertWorkspacePermission.mockImplementation(() => undefined);
    mockGetMembershipRole.mockResolvedValue({ role: "owner" } as Awaited<
      ReturnType<typeof getMembershipRole>
    >);
    mockGetExistingSubscription.mockResolvedValue(activeSub);
    mockGetBillingSettings.mockResolvedValue({ yearly_discount_percentage: 20 });
    mockGetWorkspaceBasic.mockResolvedValue({ name: "My Workspace", slug: "my-workspace" });
    mockStripeSubRetrieve.mockResolvedValue(stripeSubMock);
    mockStripeSubUpdate.mockResolvedValue(stripeUpdatedSubMock);
    mockStripeInvoicesRetrieve.mockResolvedValue({
      id: "inv_pending_1",
      status: "open",
    } as unknown as Awaited<ReturnType<typeof stripe.invoices.retrieve>>);
    mockStripeInvoicesFinalize.mockResolvedValue({} as Awaited<ReturnType<typeof stripe.invoices.finalizeInvoice>>);
    mockStripeInvoicesPay.mockResolvedValue({
      id: "inv_pending_1",
      status: "paid",
    } as unknown as Awaited<ReturnType<typeof stripe.invoices.pay>>);
  });

  it("throws 403 when user has no membership", async () => {
    mockGetMembershipRole.mockResolvedValueOnce(null);

    await expect(
      upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro")
    ).rejects.toMatchObject({ status: 403 });
  });

  it("throws 403 when user lacks workspace:update permission", async () => {
    mockAssertWorkspacePermission.mockImplementationOnce(() => {
      throw new AppError("Forbidden", 403);
    });

    await expect(
      upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro")
    ).rejects.toMatchObject({ status: 403 });
  });

  it("throws 404 when no active subscription", async () => {
    mockGetExistingSubscription.mockResolvedValueOnce(null);

    await expect(
      upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro")
    ).rejects.toMatchObject({ status: 404 });
  });

  it("throws 404 when target plan not found", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    await expect(
      upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro")
    ).rejects.toMatchObject({ status: 404 });
  });

  it("throws 400 when target plan is lower price (use downgrade instead)", async () => {
    const proSub = { ...activeSub, plan_id: "plan-pro" };
    mockGetExistingSubscription.mockResolvedValueOnce(proSub);
    mockGetPlanWithLimits
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    await expect(
      upgradeSubscriptionService(supabase, user, "ws-1", "plan-starter")
    ).rejects.toMatchObject({ status: 400 });
  });

  it("throws 400 when switching yearly billing to monthly on the same plan", async () => {
    const yearlyProSub = {
      ...activeSub,
      plan_id: "plan-pro",
      billing_interval: "year" as const,
    };
    mockGetExistingSubscription.mockResolvedValueOnce(yearlyProSub);
    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    await expect(
      upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "month")
    ).rejects.toMatchObject({ status: 400 });
  });

  it("uses always_invoice proration and pending_if_incomplete payment behavior", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    await upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "month");

    expect(mockStripeSubUpdate).toHaveBeenCalledWith(
      "sub_stripe_1",
      expect.objectContaining({
        proration_behavior: "always_invoice",
        payment_behavior: "pending_if_incomplete",
      }),
      expect.objectContaining({ idempotencyKey: expect.stringContaining("upgrade-sub_stripe_1-plan-pro-month") })
    );
  });

  it("returns pendingInvoiceId from the latest_invoice", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    const result = await upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "month");

    expect(result).toEqual({ pendingInvoiceId: "inv_pending_1", paid: true });
  });

  it("finalizes draft invoice with auto_advance true", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);
    mockStripeInvoicesRetrieve.mockResolvedValueOnce({
      id: "inv_pending_1",
      status: "draft",
    } as unknown as Awaited<ReturnType<typeof stripe.invoices.retrieve>>);

    await upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "month");

    expect(mockStripeInvoicesFinalize).toHaveBeenCalledWith("inv_pending_1", {
      auto_advance: true,
    });
  });

  it("does not finalize invoice when already open", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    await upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "month");

    expect(mockStripeInvoicesFinalize).not.toHaveBeenCalled();
  });

  it("throws 500 when Stripe returns no latest_invoice", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);
    mockStripeSubUpdate.mockResolvedValueOnce({
      ...stripeUpdatedSubMock,
      latest_invoice: null,
    } as unknown as Awaited<ReturnType<typeof stripe.subscriptions.update>>);

    await expect(
      upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "month")
    ).rejects.toMatchObject({ status: 500 });
  });

  it("updates Stripe metadata with target plan and interval in a separate call after upgrade", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    await upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "month");

    expect(mockStripeSubUpdate).toHaveBeenCalledTimes(2);
    expect(mockStripeSubUpdate).toHaveBeenNthCalledWith(
      1,
      "sub_stripe_1",
      expect.not.objectContaining({ metadata: expect.anything() }),
      expect.objectContaining({ idempotencyKey: expect.stringContaining("upgrade-sub_stripe_1-plan-pro-month") })
    );
    expect(mockStripeSubUpdate).toHaveBeenNthCalledWith(
      2,
      "sub_stripe_1",
      {
        metadata: { plan_id: "plan-pro", billing_interval: "month" },
      },
      expect.objectContaining({ idempotencyKey: expect.stringContaining("-metadata") })
    );
  });

  it("creates a yearly price when billingInterval is year", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);
    mockStripePriceCreate.mockResolvedValueOnce({
      id: "price-pro-yearly",
    } as Awaited<ReturnType<typeof stripe.prices.create>>);

    await upgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "year");

    expect(mockStripePriceCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        recurring: { interval: "year" },
      })
    );
  });
});

describe("previewUpgradeProrationService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAssertWorkspacePermission.mockImplementation(() => undefined);
    mockGetMembershipRole.mockResolvedValue({ role: "owner" } as Awaited<
      ReturnType<typeof getMembershipRole>
    >);
    mockGetExistingSubscription.mockResolvedValue(activeSub);
    mockGetBillingSettings.mockResolvedValue({ yearly_discount_percentage: null });
    mockStripeSubRetrieve.mockResolvedValue(stripeSubMock);
    mockStripeInvoicesCreatePreview.mockResolvedValue({
      amount_due: 482,
      currency: "usd",
      lines: {
        data: [
          {
            description: "Unused time on Starter",
            amount: -290,
            parent: { subscription_item_details: { proration: true }, invoice_item_details: null },
          },
          {
            description: "Remaining time on Pro",
            amount: 772,
            parent: { subscription_item_details: { proration: true }, invoice_item_details: null },
          },
        ],
      },
    } as unknown as Awaited<ReturnType<typeof stripe.invoices.createPreview>>);
  });

  it("returns amountDue, currency, and lines from Stripe preview", async () => {
    mockGetPlanWithLimits.mockResolvedValueOnce(
      proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>
    );

    const result = await previewUpgradeProrationService(supabase, user, "ws-1", "plan-pro");

    expect(result.amountDue).toBe(482);
    expect(result.currency).toBe("usd");
    expect(result.lines).toHaveLength(2);
  });

  it("calls createPreview with subscription_details proration params", async () => {
    mockGetPlanWithLimits.mockResolvedValueOnce(
      proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>
    );

    await previewUpgradeProrationService(supabase, user, "ws-1", "plan-pro");

    expect(mockStripeInvoicesCreatePreview).toHaveBeenCalledWith(
      expect.objectContaining({
        subscription: "sub_stripe_1",
        subscription_details: expect.objectContaining({
          proration_behavior: "always_invoice",
        }),
      })
    );
  });

  it("throws 403 when user has no membership", async () => {
    mockGetMembershipRole.mockResolvedValueOnce(null);

    await expect(
      previewUpgradeProrationService(supabase, user, "ws-1", "plan-pro")
    ).rejects.toMatchObject({ status: 403 });
  });

  it("throws 404 when no active subscription", async () => {
    mockGetExistingSubscription.mockResolvedValueOnce(null);

    await expect(
      previewUpgradeProrationService(supabase, user, "ws-1", "plan-pro")
    ).rejects.toMatchObject({ status: 404 });
  });
});

describe("downgradeSubscriptionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAssertWorkspacePermission.mockImplementation(() => undefined);
    mockGetMembershipRole.mockResolvedValue({ role: "owner" } as Awaited<
      ReturnType<typeof getMembershipRole>
    >);
    mockGetExistingSubscription.mockResolvedValue({
      ...activeSub,
      plan_id: "plan-pro",
    });
    mockScheduleSubscriptionDowngrade.mockResolvedValue({ applied: true });
  });

  it("schedules downgrade to end of current period", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    const before = { ...activeSub, plan_id: "plan-pro" };
    const after = {
      ...activeSub,
      plan_id: "plan-pro",
      scheduled_plan_id: "plan-starter",
      scheduled_interval: "month" as const,
      scheduled_change_at: activeSub.current_period_end,
    };
    mockGetExistingSubscription
      .mockReset()
      .mockResolvedValueOnce(before)
      .mockResolvedValueOnce(after);

    const result = await downgradeSubscriptionService(supabase, user, "ws-1", "plan-starter");

    expect(result.scheduledAt).toBe(activeSub.current_period_end);
    expect(result.subscription).toEqual(after);
  });

  it("throws 400 when target plan is higher price", async () => {
    const starterSub = { ...activeSub, plan_id: "plan-starter" };
    mockGetExistingSubscription.mockResolvedValueOnce(starterSub);

    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    await expect(
      downgradeSubscriptionService(supabase, user, "ws-1", "plan-pro")
    ).rejects.toMatchObject({ status: 400 });
  });

  it("schedules yearly to monthly on the same plan at period end", async () => {
    const yearlyProSub = {
      ...activeSub,
      plan_id: "plan-pro",
      billing_interval: "year" as const,
    };
    mockGetExistingSubscription
      .mockReset()
      .mockResolvedValueOnce(yearlyProSub)
      .mockResolvedValueOnce({
        ...yearlyProSub,
        scheduled_plan_id: "plan-pro",
        scheduled_interval: "month" as const,
        scheduled_change_at: yearlyProSub.current_period_end,
      });

    mockGetPlanWithLimits
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    const result = await downgradeSubscriptionService(supabase, user, "ws-1", "plan-pro", "month");

    expect(result.scheduledAt).toBe(yearlyProSub.current_period_end);
    expect(mockScheduleSubscriptionDowngrade).toHaveBeenCalledWith(
      expect.anything(),
      "sub_stripe_1",
      "plan-pro",
      "month",
      yearlyProSub.current_period_end
    );
  });

  it("throws 404 when no active subscription", async () => {
    mockGetExistingSubscription.mockResolvedValueOnce(null);

    await expect(
      downgradeSubscriptionService(supabase, user, "ws-1", "plan-starter")
    ).rejects.toMatchObject({ status: 404 });
  });

  it("does not call Stripe — downgrade is local-only until renewal", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    const before = { ...activeSub, plan_id: "plan-pro" };
    const after = {
      ...activeSub,
      plan_id: "plan-pro",
      scheduled_plan_id: "plan-starter",
      scheduled_interval: "month" as const,
      scheduled_change_at: activeSub.current_period_end,
    };
    mockGetExistingSubscription
      .mockReset()
      .mockResolvedValueOnce(before)
      .mockResolvedValueOnce(after);

    await downgradeSubscriptionService(supabase, user, "ws-1", "plan-starter");

    expect(mockStripeSubUpdate).not.toHaveBeenCalled();
  });

  it("throws 409 when a downgrade is already scheduled", async () => {
    mockGetExistingSubscription.mockResolvedValueOnce({
      ...activeSub,
      plan_id: "plan-pro",
      scheduled_plan_id: "plan-starter",
    });
    mockGetPlanWithLimits
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);

    await expect(
      downgradeSubscriptionService(supabase, user, "ws-1", "plan-starter")
    ).rejects.toMatchObject({ status: 409, message: DOWNGRADE_ALREADY_SCHEDULED_CODE });

    expect(mockScheduleSubscriptionDowngrade).not.toHaveBeenCalled();
  });

  it("throws 409 when scheduling is skipped because a downgrade was scheduled concurrently", async () => {
    mockGetPlanWithLimits
      .mockResolvedValueOnce(starterPlan as Awaited<ReturnType<typeof getPlanWithLimits>>)
      .mockResolvedValueOnce(proPlan as Awaited<ReturnType<typeof getPlanWithLimits>>);
    mockScheduleSubscriptionDowngrade.mockResolvedValueOnce({ applied: false });

    await expect(
      downgradeSubscriptionService(supabase, user, "ws-1", "plan-starter")
    ).rejects.toMatchObject({ status: 409, message: DOWNGRADE_ALREADY_SCHEDULED_CODE });
  });
});

describe("cancelSubscriptionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAssertWorkspacePermission.mockImplementation(() => undefined);
    mockGetMembershipRole.mockResolvedValue({ role: "owner" } as Awaited<
      ReturnType<typeof getMembershipRole>
    >);
    mockGetExistingSubscription.mockResolvedValue(activeSub);
    mockStripeSubUpdate.mockResolvedValue({} as Awaited<ReturnType<typeof stripe.subscriptions.update>>);
  });

  it("sets cancel_at_period_end via Stripe and returns true", async () => {
    mockGetExistingSubscription
      .mockReset()
      .mockResolvedValueOnce(activeSub)
      .mockResolvedValueOnce({ ...activeSub, cancel_at_period_end: true });

    const result = await cancelSubscriptionService(supabase, user, "ws-1");

    expect(result.cancelAtPeriodEnd).toBe(true);
    expect(result.subscription).toEqual({ ...activeSub, cancel_at_period_end: true });
    expect(mockStripeSubUpdate).toHaveBeenCalledWith(
      "sub_stripe_1",
      { cancel_at_period_end: true }
    );
  });

  it("throws 403 for non-members", async () => {
    mockGetMembershipRole.mockResolvedValueOnce(null);

    await expect(cancelSubscriptionService(supabase, user, "ws-1")).rejects.toMatchObject({
      status: 403,
    });
  });
});

describe("resumeSubscriptionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAssertWorkspacePermission.mockImplementation(() => undefined);
    mockGetMembershipRole.mockResolvedValue({ role: "owner" } as Awaited<
      ReturnType<typeof getMembershipRole>
    >);
    mockStripeSubUpdate.mockResolvedValue({} as Awaited<ReturnType<typeof stripe.subscriptions.update>>);
  });

  it("clears cancel_at_period_end when scheduled for cancellation", async () => {
    mockGetExistingSubscription
      .mockReset()
      .mockResolvedValueOnce({ ...activeSub, cancel_at_period_end: true })
      .mockResolvedValueOnce({ ...activeSub, cancel_at_period_end: false });

    const result = await resumeSubscriptionService(supabase, user, "ws-1");

    expect(result.subscription).toEqual({ ...activeSub, cancel_at_period_end: false });
    expect(mockStripeSubUpdate).toHaveBeenCalledWith("sub_stripe_1", {
      cancel_at_period_end: false,
    });
  });

  it("clears scheduled downgrade without calling Stripe", async () => {
    mockGetExistingSubscription
      .mockReset()
      .mockResolvedValueOnce({
        ...activeSub,
        cancel_at_period_end: false,
        scheduled_plan_id: "plan-starter",
      })
      .mockResolvedValueOnce({
        ...activeSub,
        cancel_at_period_end: false,
        scheduled_plan_id: null,
        scheduled_interval: null,
        scheduled_change_at: null,
      });

    const result = await resumeSubscriptionService(supabase, user, "ws-1");

    expect(result.subscription).toEqual({
      ...activeSub,
      cancel_at_period_end: false,
      scheduled_plan_id: null,
      scheduled_interval: null,
      scheduled_change_at: null,
    });
    expect(mockStripeSubUpdate).not.toHaveBeenCalled();
  });

  it("throws 400 when nothing is scheduled", async () => {
    mockGetExistingSubscription.mockResolvedValue(activeSub);

    await expect(resumeSubscriptionService(supabase, user, "ws-1")).rejects.toMatchObject({
      status: 400,
    });
  });
});

const stripeSubWithPrice = {
  ...stripeSubMock,
  items: {
    data: [
      {
        id: "si-1",
        current_period_start: 1704067200,
        current_period_end: 1706745600,
        price: { id: "price-pro", recurring: { interval: "month" } },
      },
    ],
  },
  metadata: { workspace_id: "ws-1", plan_id: "plan-starter", billing_interval: "month" },
} as unknown as Awaited<ReturnType<typeof stripe.subscriptions.retrieve>>;

describe("syncSubscriptionFromStripeService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSyncSubscription.mockResolvedValue(undefined);
    mockGetPlanByStripePrice.mockResolvedValue(null);
  });

  it("resolves plan from Stripe price ID when plan exists in DB", async () => {
    mockStripeSubRetrieve.mockResolvedValueOnce(stripeSubWithPrice);
    mockGetPlanByStripePrice.mockResolvedValueOnce({ id: "plan-pro" });

    await syncSubscriptionFromStripeService(supabase, "sub_stripe_1");

    expect(mockGetPlanByStripePrice).toHaveBeenCalledWith(supabase, "price-pro");
    expect(mockSyncSubscription).toHaveBeenCalledWith(
      supabase,
      "sub_stripe_1",
      expect.objectContaining({ plan_id: "plan-pro" })
    );
  });

  it("falls back to metadata plan_id when price not found in DB", async () => {
    mockStripeSubRetrieve.mockResolvedValueOnce(stripeSubWithPrice);
    mockGetPlanByStripePrice.mockResolvedValueOnce(null);

    await syncSubscriptionFromStripeService(supabase, "sub_stripe_1");

    expect(mockSyncSubscription).toHaveBeenCalledWith(
      supabase,
      "sub_stripe_1",
      expect.objectContaining({ plan_id: "plan-starter" })
    );
  });

  it("resolves billing_interval from price recurring interval when metadata is absent", async () => {
    const subNoIntervalMeta = {
      ...stripeSubWithPrice,
      metadata: { workspace_id: "ws-1" },
    } as unknown as Awaited<ReturnType<typeof stripe.subscriptions.retrieve>>;
    mockStripeSubRetrieve.mockResolvedValueOnce(subNoIntervalMeta);

    await syncSubscriptionFromStripeService(supabase, "sub_stripe_1");

    expect(mockSyncSubscription).toHaveBeenCalledWith(
      supabase,
      "sub_stripe_1",
      expect.objectContaining({ billing_interval: "month" })
    );
  });

  it("prefers metadata billing_interval over price interval", async () => {
    const subWithYearMeta = {
      ...stripeSubWithPrice,
      metadata: { workspace_id: "ws-1", billing_interval: "year" },
    } as unknown as Awaited<ReturnType<typeof stripe.subscriptions.retrieve>>;
    mockStripeSubRetrieve.mockResolvedValueOnce(subWithYearMeta);

    await syncSubscriptionFromStripeService(supabase, "sub_stripe_1");

    expect(mockSyncSubscription).toHaveBeenCalledWith(
      supabase,
      "sub_stripe_1",
      expect.objectContaining({ billing_interval: "year" })
    );
  });
});

describe("getGracePeriodEnd", () => {
  it("returns a date 7 days in the future", () => {
    const before = new Date();
    const end = new Date(getGracePeriodEnd());
    const after = new Date();

    const diffDays = (end.getTime() - before.getTime()) / (1000 * 60 * 60 * 24);
    expect(diffDays).toBeGreaterThanOrEqual(6.9);
    expect(diffDays).toBeLessThanOrEqual(7.1);
    expect(end >= before).toBe(true);
    expect(end <= new Date(after.getTime() + 8 * 24 * 60 * 60 * 1000)).toBe(true);
  });
});
