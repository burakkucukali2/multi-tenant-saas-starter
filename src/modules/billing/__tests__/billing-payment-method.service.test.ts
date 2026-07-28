import { AppError } from "@lib/app-error";

jest.mock("../billing.repository", () => ({
  getActiveSubscription: jest.fn(),
  getMembershipRole: jest.fn(),
  getWorkspaceBasic: jest.fn(),
  updateSubscriptionPaymentMethod: jest.fn(),
  recordSubscriptionPaymentFailure: jest.fn(),
  clearSubscriptionPaymentFailure: jest.fn(),
}));

jest.mock("@lib/rbac/workspace-authorization", () => ({
  assertWorkspacePermission: jest.fn(),
}));

jest.mock("@lib/stripe/client", () => ({
  stripe: {
    customers: {
      retrieve: jest.fn(),
      update: jest.fn(),
    },
    paymentMethods: {
      list: jest.fn(),
      retrieve: jest.fn(),
      detach: jest.fn(),
    },
    setupIntents: {
      create: jest.fn(),
      retrieve: jest.fn(),
    },
    subscriptions: {
      update: jest.fn(),
      retrieve: jest.fn(),
    },
    invoices: {
      retrieve: jest.fn(),
      pay: jest.fn(),
    },
    billingPortal: {
      sessions: {
        create: jest.fn(),
      },
    },
  },
}));

import { assertWorkspacePermission } from "@lib/rbac/workspace-authorization";
import { stripe } from "@lib/stripe/client";
import {
  createSetupIntentService,
  listPaymentMethodsService,
  removePaymentMethodService,
  retryInvoicePaymentService,
  setDefaultPaymentMethodService,
} from "../billing-payment-method.service";
import {
  clearSubscriptionPaymentFailure,
  getActiveSubscription,
  getMembershipRole,
  recordSubscriptionPaymentFailure,
  updateSubscriptionPaymentMethod,
} from "../billing.repository";
import type { Subscription } from "../types";

const supabase = {} as Parameters<typeof listPaymentMethodsService>[0];
const user = { id: "user-1", email: "user@test.com" } as Parameters<typeof listPaymentMethodsService>[1];
const workspaceId = "workspace-1";

const subscription: Subscription = {
  id: "sub-1",
  workspace_id: workspaceId,
  plan_id: "plan-1",
  stripe_subscription_id: "sub_stripe_1",
  stripe_customer_id: "cus_1",
  status: "active",
  current_period_start: "2026-01-01T00:00:00.000Z",
  current_period_end: "2026-02-01T00:00:00.000Z",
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

const mockGetMembershipRole = getMembershipRole as jest.MockedFunction<typeof getMembershipRole>;
const mockGetActiveSubscription = getActiveSubscription as jest.MockedFunction<typeof getActiveSubscription>;
const mockAssertWorkspacePermission = assertWorkspacePermission as jest.MockedFunction<
  typeof assertWorkspacePermission
>;
const mockCustomersRetrieve = stripe.customers.retrieve as jest.MockedFunction<typeof stripe.customers.retrieve>;
const mockPaymentMethodsList = stripe.paymentMethods.list as jest.MockedFunction<typeof stripe.paymentMethods.list>;
const mockPaymentMethodsRetrieve = stripe.paymentMethods.retrieve as jest.MockedFunction<typeof stripe.paymentMethods.retrieve>;
const mockPaymentMethodsDetach = stripe.paymentMethods.detach as jest.MockedFunction<typeof stripe.paymentMethods.detach>;
const mockSetupIntentsCreate = stripe.setupIntents.create as jest.MockedFunction<typeof stripe.setupIntents.create>;
const mockCustomersUpdate = stripe.customers.update as jest.MockedFunction<typeof stripe.customers.update>;
const mockSubscriptionsUpdate = stripe.subscriptions.update as jest.MockedFunction<typeof stripe.subscriptions.update>;
const mockInvoicesRetrieve = stripe.invoices.retrieve as jest.MockedFunction<typeof stripe.invoices.retrieve>;
const mockInvoicesPay = stripe.invoices.pay as jest.MockedFunction<typeof stripe.invoices.pay>;
const mockUpdateSubscriptionPaymentMethod = updateSubscriptionPaymentMethod as jest.MockedFunction<typeof updateSubscriptionPaymentMethod>;
const mockRecordSubscriptionPaymentFailure = recordSubscriptionPaymentFailure as jest.MockedFunction<typeof recordSubscriptionPaymentFailure>;
const mockClearSubscriptionPaymentFailure = clearSubscriptionPaymentFailure as jest.MockedFunction<typeof clearSubscriptionPaymentFailure>;

describe("billing-payment-method.service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetMembershipRole.mockResolvedValue({ role: "owner" });
    mockAssertWorkspacePermission.mockImplementation(() => undefined);
    mockGetActiveSubscription.mockResolvedValue(subscription);
  });

  it("lists saved card payment methods for a workspace", async () => {
    mockCustomersRetrieve.mockResolvedValue({
      deleted: false,
      invoice_settings: { default_payment_method: "pm_default" },
    } as never);
    mockPaymentMethodsList.mockResolvedValue({
      data: [
        {
          id: "pm_default",
          type: "card",
          card: { brand: "visa", last4: "4242", exp_month: 12, exp_year: 2027 },
        },
      ],
    } as never);

    const result = await listPaymentMethodsService(supabase, user, workspaceId);

    expect(result).toEqual([
      {
        id: "pm_default",
        brand: "visa",
        last4: "4242",
        expMonth: 12,
        expYear: 2027,
        isDefault: true,
      },
    ]);
  });

  it("creates a setup intent for the workspace customer", async () => {
    mockSetupIntentsCreate.mockResolvedValue({ client_secret: "seti_secret" } as never);

    const result = await createSetupIntentService(supabase, user, workspaceId);

    expect(result).toEqual({ clientSecret: "seti_secret" });
    expect(mockSetupIntentsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: "cus_1",
        payment_method_types: ["card"],
      })
    );
  });

  it("sets the default payment method on the customer and subscription", async () => {
    mockPaymentMethodsRetrieve.mockResolvedValue({
      id: "pm_1",
      customer: "cus_1",
    } as never);

    await setDefaultPaymentMethodService(supabase, user, workspaceId, "pm_1");

    expect(mockCustomersUpdate).toHaveBeenCalledWith("cus_1", {
      invoice_settings: { default_payment_method: "pm_1" },
    });
    expect(mockSubscriptionsUpdate).toHaveBeenCalledWith("sub_stripe_1", {
      default_payment_method: "pm_1",
    });
    expect(mockUpdateSubscriptionPaymentMethod).toHaveBeenCalledWith(
      supabase,
      "sub_stripe_1",
      "pm_1"
    );
  });

  it("rejects removing the default payment method", async () => {
    mockPaymentMethodsRetrieve.mockResolvedValue({
      id: "pm_default",
      customer: "cus_1",
    } as never);
    mockCustomersRetrieve.mockResolvedValue({
      deleted: false,
      invoice_settings: { default_payment_method: "pm_default" },
    } as never);

    await expect(
      removePaymentMethodService(supabase, user, workspaceId, "pm_default")
    ).rejects.toBeInstanceOf(AppError);
    expect(mockPaymentMethodsDetach).not.toHaveBeenCalled();
  });

  it("retries invoice payment with the selected payment method", async () => {
    mockInvoicesRetrieve.mockResolvedValue({
      id: "in_1",
      customer: "cus_1",
      status: "open",
    } as never);
    mockPaymentMethodsRetrieve.mockResolvedValue({
      id: "pm_1",
      customer: "cus_1",
    } as never);
    mockCustomersRetrieve.mockResolvedValue({
      deleted: false,
      invoice_settings: { default_payment_method: "pm_1" },
    } as never);
    mockInvoicesPay.mockResolvedValue({ status: "paid" } as never);

    const result = await retryInvoicePaymentService(supabase, user, workspaceId, "in_1", "pm_1");

    expect(result).toEqual({ status: "paid" });
    expect(mockClearSubscriptionPaymentFailure).toHaveBeenCalledWith(supabase, "sub_stripe_1");
  });

  it("records payment failure when invoice retry fails", async () => {
    mockInvoicesRetrieve.mockResolvedValue({
      id: "in_1",
      customer: "cus_1",
      status: "open",
    } as never);
    mockPaymentMethodsRetrieve.mockResolvedValue({
      id: "pm_1",
      customer: "cus_1",
    } as never);
    mockCustomersRetrieve.mockResolvedValue({
      deleted: false,
      invoice_settings: { default_payment_method: "pm_1" },
    } as never);
    mockInvoicesPay.mockRejectedValue(new Error("card_declined"));

    const result = await retryInvoicePaymentService(supabase, user, workspaceId, "in_1");

    expect(result).toEqual({ status: "failed" });
    expect(mockRecordSubscriptionPaymentFailure).toHaveBeenCalled();
  });
});
