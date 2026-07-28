import { AppError } from "@lib/app-error";

jest.mock("../enterprise.repository", () => ({
  adminAssignEnterpriseSubscription: jest.fn(),
  adminGetEnterpriseSubscription: jest.fn(),
  adminListEnterpriseSubscriptions: jest.fn(),
  adminRemoveEnterpriseSubscription: jest.fn(),
  adminUpdateEnterpriseSubscription: jest.fn(),
  getEnterpriseSubscriptionByWorkspace: jest.fn(),
  updateEnterpriseStripePriceIds: jest.fn(),
}));

jest.mock("@modules/billing/billing.repository", () => ({
  getActiveSubscription: jest.fn(),
  getWorkspaceBasic: jest.fn(),
}));

jest.mock("@lib/stripe/client", () => ({
  stripe: {
    prices: {
      create: jest.fn(),
    },
  },
}));

import {
  adminAssignEnterpriseSubscription,
  adminListEnterpriseSubscriptions,
  adminRemoveEnterpriseSubscription,
  adminUpdateEnterpriseSubscription,
  getEnterpriseSubscriptionByWorkspace,
} from "../enterprise.repository";
import {
  adminAssignEnterpriseSubscriptionService,
  adminListEnterpriseSubscriptionsService,
  adminRemoveEnterpriseSubscriptionService,
  adminUpdateEnterpriseSubscriptionService,
  getWorkspaceEnterpriseSubscriptionService,
} from "../enterprise.service";
import type { Subscription } from "@modules/billing/types";
import { getActiveSubscription, getWorkspaceBasic } from "@modules/billing/billing.repository";
import { stripe } from "@lib/stripe/client";

const supabase = {} as Parameters<typeof adminListEnterpriseSubscriptionsService>[0];

const mockActiveSub: Subscription = {
  id: "sub-uuid",
  workspace_id: "ws-uuid",
  plan_id: "plan-uuid",
  stripe_subscription_id: "sub_stripe",
  stripe_customer_id: "cus_stripe",
  status: "active",
  current_period_start: "2026-01-01T00:00:00Z",
  current_period_end: "2026-02-01T00:00:00Z",
  cancel_at_period_end: false,
  trial_end: null,
  billing_interval: "month",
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

const mockWorkspace = { name: "Acme Corp", slug: "acme" };

const mockEnterprise = {
  id: "ent-uuid",
  workspace_id: "ws-uuid",
  subscription_id: "sub-uuid",
  custom_price_monthly: 250000,
  custom_price_yearly: 2400000,
  currency: "usd",
  stripe_monthly_price_id: "price_monthly",
  stripe_yearly_price_id: "price_yearly",
  entitlement_overrides: { max_seats: 500, sso: true },
  contract_notes: "Negotiated Q1 2026",
  assigned_by: "admin-uuid",
  assigned_at: "2026-01-01T00:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

beforeEach(() => jest.clearAllMocks());

describe("adminListEnterpriseSubscriptionsService", () => {
  it("delegates to repository and returns result", async () => {
    const expected = { total: 1, enterprise_subscriptions: [mockEnterprise as never] };
    (adminListEnterpriseSubscriptions as jest.MockedFunction<typeof adminListEnterpriseSubscriptions>)
      .mockResolvedValue(expected);

    const result = await adminListEnterpriseSubscriptionsService(supabase, {});
    expect(result).toBe(expected);
    expect(adminListEnterpriseSubscriptions).toHaveBeenCalledWith(supabase, {});
  });
});

describe("adminAssignEnterpriseSubscriptionService", () => {
  it("creates stripe prices and assigns enterprise subscription", async () => {
    (getActiveSubscription as jest.MockedFunction<typeof getActiveSubscription>)
      .mockResolvedValue(mockActiveSub);
    (getWorkspaceBasic as jest.MockedFunction<typeof getWorkspaceBasic>)
      .mockResolvedValue(mockWorkspace);
    (stripe.prices.create as jest.MockedFunction<typeof stripe.prices.create>)
      .mockResolvedValueOnce({ id: "price_m" } as never)
      .mockResolvedValueOnce({ id: "price_y" } as never);
    (adminAssignEnterpriseSubscription as jest.MockedFunction<typeof adminAssignEnterpriseSubscription>)
      .mockResolvedValue("ent-uuid");

    const result = await adminAssignEnterpriseSubscriptionService(supabase, {
      workspaceId: "ws-uuid",
      customPriceMonthly: 250000,
      customPriceYearly: 2400000,
      currency: "usd",
      entitlementOverrides: { max_seats: 500, sso: true },
      contractNotes: "Test contract",
      enterprisePlanProductId: "prod_enterprise",
    });

    expect(result).toEqual({ enterpriseId: "ent-uuid" });
    expect(stripe.prices.create).toHaveBeenCalledTimes(2);
    expect(adminAssignEnterpriseSubscription).toHaveBeenCalledWith(
      supabase,
      expect.objectContaining({
        workspaceId: "ws-uuid",
        subscriptionId: "sub-uuid",
        stripeMonthlyPriceId: "price_m",
        stripeYearlyPriceId: "price_y",
      })
    );
  });

  it("throws AppError when no active subscription exists", async () => {
    (getActiveSubscription as jest.MockedFunction<typeof getActiveSubscription>)
      .mockResolvedValue(null);
    (getWorkspaceBasic as jest.MockedFunction<typeof getWorkspaceBasic>)
      .mockResolvedValue(mockWorkspace);

    await expect(
      adminAssignEnterpriseSubscriptionService(supabase, {
        workspaceId: "ws-uuid",
        customPriceMonthly: null,
        customPriceYearly: null,
        currency: "usd",
        entitlementOverrides: {},
        contractNotes: null,
        enterprisePlanProductId: "prod_enterprise",
      })
    ).rejects.toThrow(AppError);
  });

  it("skips stripe price creation when prices are null", async () => {
    (getActiveSubscription as jest.MockedFunction<typeof getActiveSubscription>)
      .mockResolvedValue(mockActiveSub);
    (getWorkspaceBasic as jest.MockedFunction<typeof getWorkspaceBasic>)
      .mockResolvedValue(mockWorkspace);
    (adminAssignEnterpriseSubscription as jest.MockedFunction<typeof adminAssignEnterpriseSubscription>)
      .mockResolvedValue("ent-uuid");

    await adminAssignEnterpriseSubscriptionService(supabase, {
      workspaceId: "ws-uuid",
      customPriceMonthly: null,
      customPriceYearly: null,
      currency: "usd",
      entitlementOverrides: {},
      contractNotes: null,
      enterprisePlanProductId: "prod_enterprise",
    });

    expect(stripe.prices.create).not.toHaveBeenCalled();
  });
});

describe("adminRemoveEnterpriseSubscriptionService", () => {
  it("delegates removal to repository", async () => {
    (adminRemoveEnterpriseSubscription as jest.MockedFunction<typeof adminRemoveEnterpriseSubscription>)
      .mockResolvedValue(undefined);

    await adminRemoveEnterpriseSubscriptionService(supabase, "ent-uuid", "audit reason");
    expect(adminRemoveEnterpriseSubscription).toHaveBeenCalledWith(supabase, "ent-uuid", "audit reason");
  });
});

describe("adminUpdateEnterpriseSubscriptionService", () => {
  it("delegates update without creating new prices when prices are undefined", async () => {
    (adminUpdateEnterpriseSubscription as jest.MockedFunction<typeof adminUpdateEnterpriseSubscription>)
      .mockResolvedValue(undefined);

    await adminUpdateEnterpriseSubscriptionService(supabase, {
      enterpriseId: "ent-uuid",
      workspaceId: "ws-uuid",
      contractNotes: "Updated notes",
    });

    expect(stripe.prices.create).not.toHaveBeenCalled();
    expect(adminUpdateEnterpriseSubscription).toHaveBeenCalledWith(
      supabase,
      expect.objectContaining({ enterpriseId: "ent-uuid", contractNotes: "Updated notes" })
    );
  });
});

describe("getWorkspaceEnterpriseSubscriptionService", () => {
  it("returns enterprise subscription for the workspace", async () => {
    (getEnterpriseSubscriptionByWorkspace as jest.MockedFunction<typeof getEnterpriseSubscriptionByWorkspace>)
      .mockResolvedValue(mockEnterprise as never);

    const result = await getWorkspaceEnterpriseSubscriptionService(supabase, "ws-uuid");
    expect(result).toBe(mockEnterprise);
  });

  it("returns null when no enterprise subscription exists", async () => {
    (getEnterpriseSubscriptionByWorkspace as jest.MockedFunction<typeof getEnterpriseSubscriptionByWorkspace>)
      .mockResolvedValue(null);

    const result = await getWorkspaceEnterpriseSubscriptionService(supabase, "ws-uuid");
    expect(result).toBeNull();
  });
});
