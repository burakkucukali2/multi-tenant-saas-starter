jest.mock("@services/index", () => ({
  createServiceRoleAuthAdminService: jest.fn(),
}));

import {
  adminCreatePlanService,
  adminHardDeleteUserService,
  adminUpdatePlanService,
} from "@modules/admin/admin.service";
import type { AdminPlan, AdminPlanInput } from "@modules/admin/types";

jest.mock("@modules/admin/admin.repository", () => {
  const actual = jest.requireActual<typeof import("@modules/admin/admin.repository")>(
    "@modules/admin/admin.repository"
  );
  return {
    ...actual,
    adminGetPlanById: jest.fn(),
    adminCreatePlan: jest.fn(),
    adminUpdatePlan: jest.fn(),
    adminHardDeleteUser: jest.fn(),
  };
});

jest.mock("@lib/stripe/products", () => ({
  createProduct: jest.fn(),
  createPrice: jest.fn(),
}));

jest.mock("@lib/stripe/client", () => ({
  stripe: {
    products: {
      retrieve: jest.fn(),
      update: jest.fn(),
    },
    prices: {
      retrieve: jest.fn(),
      update: jest.fn(),
    },
    subscriptions: { cancel: jest.fn(), update: jest.fn() },
    promotionCodes: { update: jest.fn() },
    coupons: { del: jest.fn() },
  },
}));

import { stripe } from "@lib/stripe/client";
import { createPrice, createProduct } from "@lib/stripe/products";
import {
  adminCreatePlan,
  adminGetPlanById,
  adminHardDeleteUser,
  adminUpdatePlan,
} from "@modules/admin/admin.repository";
import { createServiceRoleAuthAdminService } from "@services/index";

const mockCreateProduct = createProduct as jest.MockedFunction<typeof createProduct>;
const mockCreatePrice = createPrice as jest.MockedFunction<typeof createPrice>;
const mockAdminCreatePlan = adminCreatePlan as jest.MockedFunction<typeof adminCreatePlan>;
const mockAdminGetPlanById = adminGetPlanById as jest.MockedFunction<typeof adminGetPlanById>;
const mockAdminUpdatePlan = adminUpdatePlan as jest.MockedFunction<typeof adminUpdatePlan>;
const mockAdminHardDeleteUser = adminHardDeleteUser as jest.MockedFunction<typeof adminHardDeleteUser>;
const mockCreateServiceRoleAuthAdmin = createServiceRoleAuthAdminService as jest.MockedFunction<
  typeof createServiceRoleAuthAdminService
>;
const mockProductRetrieve = stripe.products.retrieve as jest.MockedFunction<
  typeof stripe.products.retrieve
>;
const mockProductUpdate = stripe.products.update as jest.MockedFunction<
  typeof stripe.products.update
>;
const mockPriceRetrieve = stripe.prices.retrieve as jest.MockedFunction<
  typeof stripe.prices.retrieve
>;
const mockPriceUpdate = stripe.prices.update as jest.MockedFunction<typeof stripe.prices.update>;

const supabase = {} as Parameters<typeof adminCreatePlanService>[0];

const baseInput: AdminPlanInput = {
  name: "Growth",
  slug: "growth",
  description: "For growing teams",
  name_i18n: null,
  description_i18n: null,
  billing_model: "seat_based",
  stripe_product_id: null,
  stripe_price_id: null,
  price_amount: 4900,
  currency: "usd",
  interval: "month",
  features: {},
  limits: {},
  features_i18n: null,
  limits_i18n: null,
  is_active: true,
};

const createdPlan: AdminPlan = {
  id: "plan-uuid-1",
  name: baseInput.name,
  slug: baseInput.slug,
  description: baseInput.description,
  name_i18n: null,
  description_i18n: null,
  billing_model: baseInput.billing_model,
  stripe_product_id: "prod_new",
  stripe_price_id: "price_new",
  price_amount: baseInput.price_amount,
  currency: baseInput.currency,
  interval: baseInput.interval,
  features: baseInput.features,
  limits: baseInput.limits,
  features_i18n: null,
  limits_i18n: null,
  is_active: true,
  yearly_discount_percentage: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("adminHardDeleteUserService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAdminHardDeleteUser.mockResolvedValue(undefined);
  });

  it("purges profile via RPC then deletes auth user", async () => {
    const deleteUser = jest.fn().mockResolvedValue({ data: {}, error: null });
    mockCreateServiceRoleAuthAdmin.mockReturnValue({ deleteUser } as never);

    await adminHardDeleteUserService(supabase, "user-uuid", "reason");

    expect(mockAdminHardDeleteUser).toHaveBeenCalledWith(supabase, "user-uuid", "reason");
    expect(deleteUser).toHaveBeenCalledWith("user-uuid", false);
  });

  it("throws when auth delete fails after successful RPC purge", async () => {
    const deleteUser = jest.fn().mockResolvedValue({ data: {}, error: { message: "fail" } });
    mockCreateServiceRoleAuthAdmin.mockReturnValue({ deleteUser } as never);

    await expect(adminHardDeleteUserService(supabase, "user-uuid")).rejects.toThrow(
      "AUTH_USER_DELETE_FAILED"
    );
  });

  it("ignores auth not-found after successful RPC purge", async () => {
    const deleteUser = jest
      .fn()
      .mockResolvedValue({ data: {}, error: { message: "User not found" } });
    mockCreateServiceRoleAuthAdmin.mockReturnValue({ deleteUser } as never);

    await expect(adminHardDeleteUserService(supabase, "user-uuid")).resolves.toBeUndefined();
  });
});

describe("adminCreatePlanService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateProduct.mockResolvedValue({ id: "prod_new" } as Awaited<
      ReturnType<typeof createProduct>
    >);
    mockCreatePrice.mockResolvedValue({ id: "price_new" } as Awaited<ReturnType<typeof createPrice>>);
    mockAdminCreatePlan.mockResolvedValue(createdPlan);
    mockProductRetrieve.mockResolvedValue({ metadata: {} } as Awaited<
      ReturnType<typeof stripe.products.retrieve>
    >);
    mockPriceRetrieve.mockResolvedValue({ metadata: {} } as Awaited<
      ReturnType<typeof stripe.prices.retrieve>
    >);
    mockProductUpdate.mockResolvedValue({} as Awaited<ReturnType<typeof stripe.products.update>>);
    mockPriceUpdate.mockResolvedValue({} as Awaited<ReturnType<typeof stripe.prices.update>>);
  });

  it("creates Stripe product and price when IDs are absent", async () => {
    const result = await adminCreatePlanService(supabase, baseInput);

    expect(mockCreateProduct).toHaveBeenCalledWith({
      name: "Growth",
      description: "For growing teams",
      metadata: { plan_slug: "growth" },
    });
    expect(mockCreatePrice).toHaveBeenCalledWith({
      productId: "prod_new",
      unitAmount: 4900,
      currency: "usd",
      interval: "month",
      metadata: { plan_slug: "growth" },
    });
    expect(mockAdminCreatePlan).toHaveBeenCalledWith(
      supabase,
      expect.objectContaining({
        stripe_product_id: "prod_new",
        stripe_price_id: "price_new",
      })
    );
    expect(mockProductUpdate).toHaveBeenCalledWith(
      "prod_new",
      expect.objectContaining({
        name: "Growth",
        metadata: expect.objectContaining({
          plan_id: "plan-uuid-1",
          plan_slug: "growth",
        }),
      })
    );
    expect(mockPriceUpdate).toHaveBeenCalledWith(
      "price_new",
      expect.objectContaining({
        metadata: expect.objectContaining({
          plan_id: "plan-uuid-1",
          plan_slug: "growth",
        }),
      })
    );
    expect(result).toEqual(createdPlan);
  });

  it("skips Stripe product creation when price_amount is null", async () => {
    const input: AdminPlanInput = {
      ...baseInput,
      price_amount: null,
      stripe_product_id: null,
      stripe_price_id: null,
    };
    const planNoStripe: AdminPlan = {
      ...createdPlan,
      stripe_product_id: null,
      stripe_price_id: null,
      price_amount: null,
    };
    mockAdminCreatePlan.mockResolvedValueOnce(planNoStripe);

    await adminCreatePlanService(supabase, input);

    expect(mockCreateProduct).not.toHaveBeenCalled();
    expect(mockCreatePrice).not.toHaveBeenCalled();
    expect(mockProductUpdate).not.toHaveBeenCalled();
    expect(mockPriceUpdate).not.toHaveBeenCalled();
  });

  it("only creates a price when an existing Stripe product ID is provided", async () => {
    const input: AdminPlanInput = {
      ...baseInput,
      stripe_product_id: "prod_existing",
      stripe_price_id: null,
    };
    const planWithExistingProduct: AdminPlan = {
      ...createdPlan,
      stripe_product_id: "prod_existing",
      stripe_price_id: "price_created",
    };
    mockAdminCreatePlan.mockResolvedValueOnce(planWithExistingProduct);
    mockCreatePrice.mockResolvedValueOnce({ id: "price_created" } as Awaited<
      ReturnType<typeof createPrice>
    >);

    await adminCreatePlanService(supabase, input);

    expect(mockCreateProduct).not.toHaveBeenCalled();
    expect(mockCreatePrice).toHaveBeenCalledWith(
      expect.objectContaining({
        productId: "prod_existing",
      })
    );
  });
});

describe("adminUpdatePlanService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateProduct.mockResolvedValue({ id: "prod_x" } as Awaited<
      ReturnType<typeof createProduct>
    >);
    mockCreatePrice.mockResolvedValue({ id: "price_x" } as Awaited<ReturnType<typeof createPrice>>);
    mockProductRetrieve.mockResolvedValue({ metadata: { legacy: "1" } } as unknown as Awaited<
      ReturnType<typeof stripe.products.retrieve>
    >);
    mockPriceRetrieve.mockResolvedValue({ metadata: {} } as Awaited<
      ReturnType<typeof stripe.prices.retrieve>
    >);
    mockProductUpdate.mockResolvedValue({} as Awaited<ReturnType<typeof stripe.products.update>>);
    mockPriceUpdate.mockResolvedValue({} as Awaited<ReturnType<typeof stripe.prices.update>>);
  });

  it("throws when the plan does not exist", async () => {
    mockAdminGetPlanById.mockResolvedValueOnce(null);

    await expect(adminUpdatePlanService(supabase, "missing", { name: "X" })).rejects.toThrow(
      "Plan not found"
    );
    expect(mockAdminUpdatePlan).not.toHaveBeenCalled();
  });

  it("merges existing plan, resolves Stripe, updates Stripe product name", async () => {
    const existing: AdminPlan = {
      ...createdPlan,
      id: "plan-2",
      name: "Old",
      stripe_product_id: "prod_2",
      stripe_price_id: "price_2",
    };
    mockAdminGetPlanById.mockResolvedValueOnce(existing);
    const updated: AdminPlan = { ...existing, name: "Renamed Plan" };
    mockAdminUpdatePlan.mockResolvedValueOnce(updated);

    await adminUpdatePlanService(supabase, "plan-2", { name: "Renamed Plan" });

    expect(mockAdminUpdatePlan).toHaveBeenCalled();
    expect(mockProductUpdate).toHaveBeenCalledWith(
      "prod_2",
      expect.objectContaining({
        name: "Renamed Plan",
        metadata: expect.objectContaining({
          plan_id: "plan-2",
          plan_slug: existing.slug,
          legacy: "1",
        }),
      })
    );
  });
});
