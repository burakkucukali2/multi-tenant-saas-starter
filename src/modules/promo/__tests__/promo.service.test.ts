import { stripe } from "@lib/stripe/client";
import { createStripeCoupon } from "@lib/stripe/coupons";

import {
  getPromoCodeByCode,
  getRedemptionByWorkspace,
  incrementPromoCodeRedemptions,
  insertPromoCode,
  insertPromoCodeRedemption,
  updatePromoCodeActive,
} from "../promo.repository";
import {
  createPromoCodeService,
  deactivatePromoCodeService,
  reactivatePromoCodeService,
  recordPromoCodeRedemption,
  validatePromoCode,
} from "../promo.service";
import { isExpired, validatePromoCodeFormat } from "../promo.utils";
import type { PromoCode } from "../types";

jest.mock("../promo.repository", () => ({
  getPromoCodeByCode: jest.fn(),
  getRedemptionByWorkspace: jest.fn(),
  incrementPromoCodeRedemptions: jest.fn(),
  insertPromoCode: jest.fn(),
  insertPromoCodeRedemption: jest.fn(),
  updatePromoCodeActive: jest.fn(),
  updatePromoCodeReferralOwner: jest.fn(),
}));

jest.mock("../promo.utils", () => ({
  isExpired: jest.fn().mockReturnValue(false),
  normalizePromoCode: jest.fn((code: string) => code.trim().toUpperCase()),
  validatePromoCodeFormat: jest.fn(),
}));

jest.mock("@lib/stripe/client", () => ({
  stripe: {
    coupons: {
      del: jest.fn(),
    },
  },
}));

jest.mock("@lib/stripe/coupons", () => ({
  createStripeCoupon: jest.fn(),
}));

const mockGetCode = getPromoCodeByCode as jest.MockedFunction<typeof getPromoCodeByCode>;
const mockGetRedemption = getRedemptionByWorkspace as jest.MockedFunction<
  typeof getRedemptionByWorkspace
>;
const mockIncrementRedemptions = incrementPromoCodeRedemptions as jest.MockedFunction<
  typeof incrementPromoCodeRedemptions
>;
const mockInsertCode = insertPromoCode as jest.MockedFunction<typeof insertPromoCode>;
const mockInsertRedemption = insertPromoCodeRedemption as jest.MockedFunction<
  typeof insertPromoCodeRedemption
>;
const mockUpdateActive = updatePromoCodeActive as jest.MockedFunction<typeof updatePromoCodeActive>;
const mockIsExpired = isExpired as jest.MockedFunction<typeof isExpired>;
const mockValidateFormat = validatePromoCodeFormat as jest.MockedFunction<
  typeof validatePromoCodeFormat
>;
const mockCreateStripeCoupon = createStripeCoupon as jest.MockedFunction<typeof createStripeCoupon>;
const mockStripeDel = stripe.coupons.del as jest.MockedFunction<typeof stripe.coupons.del>;

const supabase = {} as Parameters<typeof validatePromoCode>[0];

const activePromoCode: PromoCode = {
  id: "promo-1",
  code: "SAVE20",
  discount_type: "percentage",
  discount_value: 20,
  stripe_coupon_id: "coupon-1",
  stripe_promotion_code_id: "promo-code-1",
  max_redemptions: 100,
  current_redemptions: 5,
  expires_at: null,
  is_active: true,
  referral_owner_user_id: null,
  referral_owner_workspace_id: null,
  created_by: "admin-1",
  created_at: "2024-01-01T00:00:00Z",
};

describe("validatePromoCode", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsExpired.mockReturnValue(false);
  });

  it("returns valid result for valid active promo code", async () => {
    mockGetCode.mockResolvedValueOnce(activePromoCode);

    const result = await validatePromoCode(supabase, "SAVE20");
    expect(result.valid).toBe(true);
    if (result.valid) expect(result.promoCode).toEqual(activePromoCode);
  });

  it("returns invalid when promo code not found", async () => {
    mockGetCode.mockResolvedValueOnce(null);

    const result = await validatePromoCode(supabase, "NOTEXIST");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toContain("not found");
  });

  it("returns invalid when promo code is inactive", async () => {
    mockGetCode.mockResolvedValueOnce({ ...activePromoCode, is_active: false });

    const result = await validatePromoCode(supabase, "SAVE20");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toContain("no longer active");
  });

  it("returns invalid when promo code is expired", async () => {
    mockGetCode.mockResolvedValueOnce({ ...activePromoCode, expires_at: "2000-01-01" });
    mockIsExpired.mockReturnValueOnce(true);

    const result = await validatePromoCode(supabase, "SAVE20");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toContain("expired");
  });

  it("returns invalid when redemption limit reached", async () => {
    mockGetCode.mockResolvedValueOnce({
      ...activePromoCode,
      max_redemptions: 5,
      current_redemptions: 5,
    });

    const result = await validatePromoCode(supabase, "SAVE20");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toContain("usage limit");
  });

  it("returns invalid when workspace already redeemed", async () => {
    mockGetCode.mockResolvedValueOnce(activePromoCode);
    mockGetRedemption.mockResolvedValueOnce({ id: "r-1" } as ReturnType<
      typeof getRedemptionByWorkspace
    > extends Promise<infer T>
      ? T
      : never);

    const result = await validatePromoCode(supabase, "SAVE20", "ws-1");
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toContain("already been used");
  });

  it("skips workspace redemption check when workspaceId not provided", async () => {
    mockGetCode.mockResolvedValueOnce(activePromoCode);

    const result = await validatePromoCode(supabase, "SAVE20");
    expect(result.valid).toBe(true);
    expect(mockGetRedemption).not.toHaveBeenCalled();
  });

  it("allows redemption when max_redemptions is null (unlimited)", async () => {
    mockGetCode.mockResolvedValueOnce({ ...activePromoCode, max_redemptions: null });

    const result = await validatePromoCode(supabase, "SAVE20");
    expect(result.valid).toBe(true);
  });
});

describe("createPromoCodeService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsExpired.mockReturnValue(false);
    mockValidateFormat.mockReturnValue(undefined);
  });

  it("creates promo code with Stripe coupon", async () => {
    mockGetCode.mockResolvedValueOnce(null);
    mockCreateStripeCoupon.mockResolvedValueOnce({
      couponId: "stripe-coupon-1",
      promotionCodeId: "stripe-promo-1",
      promotionCode: null,
    });
    mockInsertCode.mockResolvedValueOnce(activePromoCode);

    const result = await createPromoCodeService(
      supabase,
      {
        code: "SAVE20",
        discount_type: "percentage",
        discount_value: 20,
        max_redemptions: 100,
        expires_at: null,
      },
      "admin-1"
    );

    expect(result).toEqual(activePromoCode);
    expect(mockCreateStripeCoupon).toHaveBeenCalled();
    expect(mockInsertCode).toHaveBeenCalledWith(
      supabase,
      expect.objectContaining({
        code: "SAVE20",
        stripe_coupon_id: "stripe-coupon-1",
        stripe_promotion_code_id: "stripe-promo-1",
      })
    );
  });

  it("throws DUPLICATE_CODE when code already exists", async () => {
    mockGetCode.mockResolvedValueOnce(activePromoCode);

    await expect(
      createPromoCodeService(
        supabase,
        { code: "SAVE20", discount_type: "percentage", discount_value: 20 },
        "admin-1"
      )
    ).rejects.toMatchObject({ code: "DUPLICATE_CODE" });

    expect(mockCreateStripeCoupon).not.toHaveBeenCalled();
  });

  it("throws STRIPE_CREATE_FAILED when Stripe fails", async () => {
    mockGetCode.mockResolvedValueOnce(null);
    mockCreateStripeCoupon.mockRejectedValueOnce(new Error("Stripe API error"));

    await expect(
      createPromoCodeService(
        supabase,
        { code: "SAVE20", discount_type: "percentage", discount_value: 20 },
        "admin-1"
      )
    ).rejects.toMatchObject({ code: "STRIPE_CREATE_FAILED" });

    expect(mockInsertCode).not.toHaveBeenCalled();
  });

  it("rolls back Stripe coupon when DB insert fails", async () => {
    mockGetCode.mockResolvedValueOnce(null);
    mockCreateStripeCoupon.mockResolvedValueOnce({
      couponId: "stripe-coupon-1",
      promotionCodeId: "stripe-promo-1",
      promotionCode: null,
    });
    mockInsertCode.mockRejectedValueOnce(new Error("DB error"));
    mockStripeDel.mockResolvedValueOnce({} as never);

    await expect(
      createPromoCodeService(
        supabase,
        { code: "SAVE20", discount_type: "percentage", discount_value: 20 },
        "admin-1"
      )
    ).rejects.toMatchObject({ code: "DB_INSERT_FAILED" });

    expect(mockStripeDel).toHaveBeenCalledWith("stripe-coupon-1");
  });
});

describe("deactivatePromoCodeService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("calls updatePromoCodeActive with false", async () => {
    mockUpdateActive.mockResolvedValueOnce(undefined);
    await deactivatePromoCodeService(supabase, "promo-1");
    expect(mockUpdateActive).toHaveBeenCalledWith(supabase, "promo-1", false);
  });
});

describe("reactivatePromoCodeService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("calls updatePromoCodeActive with true", async () => {
    mockUpdateActive.mockResolvedValueOnce(undefined);
    await reactivatePromoCodeService(supabase, "promo-1");
    expect(mockUpdateActive).toHaveBeenCalledWith(supabase, "promo-1", true);
  });
});

describe("recordPromoCodeRedemption", () => {
  beforeEach(() => jest.clearAllMocks());

  const redemptionParams = {
    promoCodeId: "promo-1",
    workspaceId: "ws-1",
    userId: "user-1",
    subscriptionId: "sub-1",
  };

  const redemptionRecord = {
    id: "redemption-1",
    promo_code_id: "promo-1",
    workspace_id: "ws-1",
    user_id: "user-1",
    subscription_id: "sub-1",
    created_at: "2024-01-01T00:00:00Z",
  };

  it("inserts redemption and increments count", async () => {
    mockInsertRedemption.mockResolvedValueOnce(
      redemptionRecord as ReturnType<typeof insertPromoCodeRedemption> extends Promise<infer T>
        ? T
        : never
    );
    mockIncrementRedemptions.mockResolvedValueOnce(undefined);

    const result = await recordPromoCodeRedemption(supabase, redemptionParams);

    expect(result).toEqual(redemptionRecord);
    expect(mockInsertRedemption).toHaveBeenCalledWith(supabase, {
      promo_code_id: "promo-1",
      workspace_id: "ws-1",
      user_id: "user-1",
      subscription_id: "sub-1",
    });
    expect(mockIncrementRedemptions).toHaveBeenCalledWith(supabase, "promo-1");
  });

  it("throws ALREADY_USED on unique constraint violation", async () => {
    mockInsertRedemption.mockRejectedValueOnce(new Error("unique constraint violation"));

    await expect(recordPromoCodeRedemption(supabase, redemptionParams)).rejects.toMatchObject({
      code: "ALREADY_USED",
    });

    expect(mockIncrementRedemptions).not.toHaveBeenCalled();
  });

  it("throws ALREADY_USED on duplicate key error", async () => {
    mockInsertRedemption.mockRejectedValueOnce(new Error("duplicate key value"));

    await expect(recordPromoCodeRedemption(supabase, redemptionParams)).rejects.toMatchObject({
      code: "ALREADY_USED",
    });
  });

  it("throws REDEMPTION_FAILED on increment error", async () => {
    mockInsertRedemption.mockResolvedValueOnce(
      redemptionRecord as ReturnType<typeof insertPromoCodeRedemption> extends Promise<infer T>
        ? T
        : never
    );
    mockIncrementRedemptions.mockRejectedValueOnce(new Error("increment failed"));

    await expect(recordPromoCodeRedemption(supabase, redemptionParams)).rejects.toMatchObject({
      code: "REDEMPTION_FAILED",
    });
  });

  it("handles null userId and subscriptionId", async () => {
    mockInsertRedemption.mockResolvedValueOnce({
      ...redemptionRecord,
      user_id: null,
      subscription_id: null,
    } as ReturnType<typeof insertPromoCodeRedemption> extends Promise<infer T> ? T : never);
    mockIncrementRedemptions.mockResolvedValueOnce(undefined);

    await recordPromoCodeRedemption(supabase, {
      ...redemptionParams,
      userId: null,
      subscriptionId: null,
    });

    expect(mockInsertRedemption).toHaveBeenCalledWith(supabase, {
      promo_code_id: "promo-1",
      workspace_id: "ws-1",
      user_id: null,
      subscription_id: null,
    });
  });
});
