import { createCheckoutSessionService, getWorkspaceSubscriptionService } from "../billing.service";
import { AppError } from "@lib/app-error";
import type { PromoValidationResult, PromoCode } from "@modules/promo/types";

jest.mock("../billing.repository", () => ({
  getActivePlans: jest.fn(),
  getActiveSubscription: jest.fn(),
  getBillingSettings: jest.fn(),
  getMembershipRole: jest.fn(),
  getPlanById: jest.fn(),
  getWorkspaceBasic: jest.fn(),
}));

jest.mock("@modules/promo/promo.service", () => ({
  validatePromoCode: jest.fn(),
}));

jest.mock("@modules/workspace/membership/membership.repository", () => ({
  getMembershipByUserAndWorkspace: jest.fn(),
}));

jest.mock("@lib/stripe/client", () => ({
  stripe: {
    coupons: {
      retrieve: jest.fn(),
    },
    checkout: {
      sessions: {
        create: jest.fn(),
      },
    },
  },
}));

jest.mock("@lib/stripe/coupons", () => ({
  applyStripeCouponToCheckout: jest.fn(),
}));

jest.mock("@lib/rbac/workspace-authorization", () => ({
  assertWorkspacePermission: jest.fn(),
}));

import {
  getActiveSubscription,
  getBillingSettings,
  getMembershipRole,
  getPlanById,
  getWorkspaceBasic,
} from "../billing.repository";
import { validatePromoCode } from "@modules/promo/promo.service";
import { getMembershipByUserAndWorkspace } from "@modules/workspace/membership/membership.repository";
import { stripe } from "@lib/stripe/client";
import { applyStripeCouponToCheckout } from "@lib/stripe/coupons";
import { assertWorkspacePermission } from "@lib/rbac/workspace-authorization";

const mockGetMembershipRole = getMembershipRole as jest.MockedFunction<typeof getMembershipRole>;
const mockGetExistingSubscription = getActiveSubscription as jest.MockedFunction<typeof getActiveSubscription>;
const mockGetPlanById = getPlanById as jest.MockedFunction<typeof getPlanById>;
const mockGetWorkspaceBasic = getWorkspaceBasic as jest.MockedFunction<typeof getWorkspaceBasic>;
const mockGetBillingSettings = getBillingSettings as jest.MockedFunction<typeof getBillingSettings>;
const mockValidatePromoCode = validatePromoCode as jest.MockedFunction<typeof validatePromoCode>;
const mockGetMembershipByUserAndWorkspace = getMembershipByUserAndWorkspace as jest.MockedFunction<typeof getMembershipByUserAndWorkspace>;
const mockStripeRetrieve = stripe.coupons.retrieve as jest.MockedFunction<typeof stripe.coupons.retrieve>;
const mockSessionCreate = stripe.checkout.sessions.create as jest.MockedFunction<typeof stripe.checkout.sessions.create>;
const mockApplyCoupon = applyStripeCouponToCheckout as jest.MockedFunction<typeof applyStripeCouponToCheckout>;
const mockAssertWorkspacePermission = assertWorkspacePermission as jest.MockedFunction<
  typeof assertWorkspacePermission
>;

const supabase = {} as Parameters<typeof createCheckoutSessionService>[0];
const user = { id: "user-1", email: "user@test.com" } as Parameters<typeof createCheckoutSessionService>[1];

const plan = {
  id: "plan-1",
  name: "Pro",
  slug: "pro",
  stripe_price_id: "price-1",
  stripe_product_id: null,
  price_amount: 29,
  currency: "usd",
  interval: "month",
};

const workspace = { id: "ws-1", name: "My Workspace", slug: "my-workspace" };

process.env.NEXT_PUBLIC_APP_URL = "https://app.test";

describe("getWorkspaceSubscriptionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { assertWorkspacePermission: realAssertWorkspacePermission } = jest.requireActual<
      typeof import("@lib/rbac/workspace-authorization")
    >("@lib/rbac/workspace-authorization");
    mockAssertWorkspacePermission.mockImplementation(realAssertWorkspacePermission);
  });

  it("returns subscription when user is workspace owner", async () => {
    const sub = { id: "sub-1" };
    mockGetMembershipByUserAndWorkspace.mockResolvedValueOnce({ role: "owner" });
    const { getActiveSubscription } = jest.requireMock("../billing.repository");
    getActiveSubscription.mockResolvedValueOnce(sub);

    const result = await getWorkspaceSubscriptionService(supabase, "user-1", "ws-1");
    expect(result).toEqual(sub);
    expect(mockAssertWorkspacePermission).toHaveBeenCalledWith("owner", "workspace:manageBilling");
  });

  it("throws Forbidden when user is not a member", async () => {
    mockGetMembershipByUserAndWorkspace.mockResolvedValueOnce(null);

    await expect(
      getWorkspaceSubscriptionService(supabase, "user-1", "ws-1")
    ).rejects.toMatchObject({ status: 403, message: "Forbidden" });
  });

  it("throws Forbidden when user is admin or member", async () => {
    mockGetMembershipByUserAndWorkspace.mockResolvedValueOnce({ role: "admin" });

    await expect(
      getWorkspaceSubscriptionService(supabase, "user-1", "ws-1")
    ).rejects.toMatchObject({ status: 403, message: "Forbidden" });

    mockGetMembershipByUserAndWorkspace.mockResolvedValueOnce({ role: "member" });

    await expect(
      getWorkspaceSubscriptionService(supabase, "user-1", "ws-1")
    ).rejects.toMatchObject({ status: 403, message: "Forbidden" });
  });
});

describe("createCheckoutSessionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAssertWorkspacePermission.mockImplementation(() => undefined);
    mockGetExistingSubscription.mockResolvedValue(null);
    mockGetPlanById.mockResolvedValue(plan as ReturnType<typeof getPlanById> extends Promise<infer T> ? T : never);
    mockGetWorkspaceBasic.mockResolvedValue(workspace as ReturnType<typeof getWorkspaceBasic> extends Promise<infer T> ? T : never);
    mockGetBillingSettings.mockResolvedValue({ yearly_discount_percentage: 20 } as ReturnType<typeof getBillingSettings> extends Promise<infer T> ? T : never);
    mockSessionCreate.mockResolvedValue({ url: "https://checkout.stripe.com/pay/cs_test" } as ReturnType<typeof stripe.checkout.sessions.create> extends Promise<infer T> ? T : never);
  });

  it("returns checkout URL for valid request", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);

    const url = await createCheckoutSessionService(supabase, user, "ws-1", "plan-1");
    expect(url).toBe("https://checkout.stripe.com/pay/cs_test");
  });

  it("throws Forbidden when user has no membership", async () => {
    mockGetMembershipRole.mockResolvedValueOnce(null);

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1")
    ).rejects.toMatchObject({ status: 403, message: "Forbidden" });
  });

  it("throws Forbidden when member lacks workspace billing permission", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "member" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockAssertWorkspacePermission.mockImplementationOnce(() => {
      throw new AppError("Forbidden", 403);
    });

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1")
    ).rejects.toMatchObject({ status: 403 });
  });

  it("throws 409 when workspace already has an active subscription", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockGetExistingSubscription.mockResolvedValueOnce({ id: "sub-existing" } as ReturnType<typeof getActiveSubscription> extends Promise<infer T> ? T : never);

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1")
    ).rejects.toMatchObject({ status: 409 });
  });

  it("throws 404 when plan not found", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockGetPlanById.mockResolvedValueOnce(null);

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1")
    ).rejects.toMatchObject({ status: 404, message: "Plan not found" });
  });

  it("throws 404 when workspace not found", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockGetWorkspaceBasic.mockResolvedValueOnce(null);

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1")
    ).rejects.toMatchObject({ status: 404, message: "Workspace not found" });
  });

  it("validates promo code and attaches coupon when promoCode provided", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockValidatePromoCode.mockResolvedValueOnce({
      valid: true,
      promoCode: { id: "promo-1", stripe_coupon_id: "coupon-1" } as PromoCode,
    } as PromoValidationResult);
    mockStripeRetrieve.mockResolvedValueOnce({ valid: true } as Awaited<ReturnType<typeof stripe.coupons.retrieve>>);
    mockApplyCoupon.mockResolvedValueOnce({ mode: "subscription" } as Awaited<ReturnType<typeof applyStripeCouponToCheckout>>);
    mockSessionCreate.mockResolvedValueOnce({ url: "https://checkout.stripe.com/pay/cs_test_promo" } as Awaited<ReturnType<typeof stripe.checkout.sessions.create>>);

    const url = await createCheckoutSessionService(supabase, user, "ws-1", "plan-1", "SAVE20");
    expect(url).toBe("https://checkout.stripe.com/pay/cs_test_promo");
    expect(mockApplyCoupon).toHaveBeenCalledWith(expect.anything(), "coupon-1");
  });

  it("throws 400 when promo code is invalid", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockValidatePromoCode.mockResolvedValueOnce({
      valid: false,
      reason: "This promo code has expired.",
    } as ReturnType<typeof validatePromoCode> extends Promise<infer T> ? T : never);

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1", "EXPIRED")
    ).rejects.toMatchObject({ status: 400, message: "This promo code has expired." });
  });

  it("throws 400 when Stripe coupon is expired/invalid", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockValidatePromoCode.mockResolvedValueOnce({
      valid: true,
      promoCode: { id: "promo-1", stripe_coupon_id: "coupon-1" } as PromoCode,
    } as PromoValidationResult);
    mockStripeRetrieve.mockResolvedValueOnce({ valid: false } as Awaited<ReturnType<typeof stripe.coupons.retrieve>>);

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1", "EXPIRED_STRIPE")
    ).rejects.toMatchObject({ status: 400 });
  });

  it("throws 500 when Stripe session create fails", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockSessionCreate.mockRejectedValueOnce(new Error("Stripe network error"));

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1")
    ).rejects.toMatchObject({ status: 500 });
  });

  it("throws 500 when Stripe session returns no URL", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockSessionCreate.mockResolvedValueOnce({ url: null } as ReturnType<typeof stripe.checkout.sessions.create> extends Promise<infer T> ? T : never);

    await expect(
      createCheckoutSessionService(supabase, user, "ws-1", "plan-1")
    ).rejects.toMatchObject({ status: 500 });
  });

  it("uses yearly billing when billingInterval is year and conditions met", async () => {
    mockGetMembershipRole.mockResolvedValueOnce({ role: "owner" } as ReturnType<typeof getMembershipRole> extends Promise<infer T> ? T : never);
    mockSessionCreate.mockResolvedValueOnce({ url: "https://checkout.stripe.com/yearly" } as ReturnType<typeof stripe.checkout.sessions.create> extends Promise<infer T> ? T : never);

    const url = await createCheckoutSessionService(
      supabase,
      user,
      "ws-1",
      "plan-1",
      undefined,
      "year"
    );

    expect(url).toBe("https://checkout.stripe.com/yearly");
    const call = mockSessionCreate.mock.calls[0][0]!;
    const lineItem = call.line_items![0] as Record<string, unknown>;
    expect(lineItem).toHaveProperty("price_data");
    expect(((lineItem as Record<string, unknown>).price_data as Record<string, unknown>).recurring).toEqual({ interval: "year" });
  });
});
