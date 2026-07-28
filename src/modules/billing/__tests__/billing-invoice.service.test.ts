import { AppError } from "@lib/app-error";

jest.mock("../billing.repository", () => ({
  getActiveSubscription: jest.fn(),
  getMembershipRole: jest.fn(),
}));

jest.mock("@lib/stripe/client", () => ({
  stripe: {
    invoices: {
      list: jest.fn(),
      retrieve: jest.fn(),
      createPreview: jest.fn(),
    },
    paymentMethods: {
      retrieve: jest.fn(),
    },
    paymentIntents: {
      retrieve: jest.fn(),
    },
  },
}));

import { stripe } from "@lib/stripe/client";
import {
  getInvoiceHostedUrlService,
  getUpcomingInvoicePreviewService,
  getWorkspaceInvoiceService,
  listWorkspaceInvoicesService,
  mapInvoiceStatus,
  mapStripeInvoice,
} from "../billing-invoice.service";
import { getActiveSubscription, getMembershipRole } from "../billing.repository";
import type { Subscription } from "../types";

const supabase = {} as Parameters<typeof listWorkspaceInvoicesService>[0];
const user = { id: "user-1", email: "user@test.com" } as Parameters<
  typeof listWorkspaceInvoicesService
>[1];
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

const mockStripeInvoicesList = stripe.invoices.list as jest.MockedFunction<
  typeof stripe.invoices.list
>;
const mockStripeInvoicesRetrieve = stripe.invoices.retrieve as jest.MockedFunction<
  typeof stripe.invoices.retrieve
>;
const mockStripeInvoicesCreatePreview = stripe.invoices.createPreview as jest.MockedFunction<
  typeof stripe.invoices.createPreview
>;
const mockStripePaymentMethodsRetrieve = stripe.paymentMethods.retrieve as jest.MockedFunction<
  typeof stripe.paymentMethods.retrieve
>;
const mockStripePaymentIntentsRetrieve = stripe.paymentIntents.retrieve as jest.MockedFunction<
  typeof stripe.paymentIntents.retrieve
>;
const mockGetActiveSubscription = getActiveSubscription as jest.MockedFunction<
  typeof getActiveSubscription
>;
const mockGetMembershipRole = getMembershipRole as jest.MockedFunction<typeof getMembershipRole>;

describe("billing-invoice.service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetMembershipRole.mockResolvedValue({ role: "owner" } as Awaited<
      ReturnType<typeof getMembershipRole>
    >);
    mockGetActiveSubscription.mockResolvedValue(subscription);
  });

  it("maps failed status for open invoices with attempts", () => {
    expect(
      mapInvoiceStatus({
        status: "open",
        attempt_count: 2,
        post_payment_credit_notes_amount: 0,
      } as Parameters<typeof mapInvoiceStatus>[0])
    ).toBe("failed");
  });

  it("maps refunded status for paid invoices with credit notes", () => {
    expect(
      mapInvoiceStatus({
        status: "paid",
        attempt_count: 1,
        post_payment_credit_notes_amount: 100,
      } as Parameters<typeof mapInvoiceStatus>[0])
    ).toBe("refunded");
  });

  it("maps hosted and pdf links from Stripe invoices", () => {
    const mapped = mapStripeInvoice({
      id: "in_1",
      number: "INV-1001",
      status: "paid",
      amount_due: 0,
      amount_paid: 3900,
      currency: "usd",
      created: 1_718_208_000,
      period_start: 1_717_920_000,
      period_end: 1_718_208_000,
      hosted_invoice_url: "https://stripe.test/hosted",
      invoice_pdf: "https://stripe.test/pdf",
      payments: {
        data: [
          {
            is_default: true,
            payment: {
              type: "payment_intent",
              payment_intent: {
                payment_method: {
                  type: "card",
                  card: { brand: "visa", last4: "4242" },
                },
              },
            },
          },
        ],
      },
      attempt_count: 1,
      post_payment_credit_notes_amount: 0,
    } as Parameters<typeof mapStripeInvoice>[0]);

    expect(mapped.hostedInvoiceUrl).toBe("https://stripe.test/hosted");
    expect(mapped.invoicePdf).toBe("https://stripe.test/pdf");
    expect(mapped.paymentMethodSummary).toBe("Visa ···· 4242");
  });

  it("lists invoices for the workspace customer", async () => {
    mockStripeInvoicesList.mockResolvedValue({
      data: [
        {
          id: "in_1",
          number: "INV-1001",
          status: "paid",
          amount_due: 0,
          amount_paid: 3900,
          currency: "usd",
          created: 1_718_208_000,
          period_start: 1_717_920_000,
          period_end: 1_718_208_000,
          hosted_invoice_url: "https://stripe.test/hosted",
          invoice_pdf: "https://stripe.test/pdf",
          attempt_count: 1,
          post_payment_credit_notes_amount: 0,
        },
      ],
      has_more: false,
    } as Awaited<ReturnType<typeof stripe.invoices.list>>);

    const result = await listWorkspaceInvoicesService(supabase, user, workspaceId, {});

    expect(mockStripeInvoicesList).toHaveBeenCalledWith({
      customer: "cus_1",
      limit: 20,
      starting_after: undefined,
    });
    expect(result.invoices).toHaveLength(1);
    expect(result.hasMore).toBe(false);
  });

  it("loads payment method summary from Stripe when only payment intent ids are present", async () => {
    mockStripeInvoicesList.mockResolvedValue({
      data: [
        {
          id: "in_1",
          number: "INV-1001",
          status: "paid",
          amount_due: 0,
          amount_paid: 3900,
          currency: "usd",
          created: 1_718_208_000,
          period_start: 1_717_920_000,
          period_end: 1_718_208_000,
          hosted_invoice_url: "https://stripe.test/hosted",
          invoice_pdf: "https://stripe.test/pdf",
          attempt_count: 1,
          post_payment_credit_notes_amount: 0,
          payments: {
            data: [
              {
                is_default: true,
                payment: {
                  type: "payment_intent",
                  payment_intent: "pi_1",
                },
              },
            ],
          },
        },
      ],
      has_more: false,
    } as Awaited<ReturnType<typeof stripe.invoices.list>>);
    mockStripePaymentIntentsRetrieve.mockResolvedValue({
      id: "pi_1",
      payment_method: "pm_1",
    } as Awaited<ReturnType<typeof stripe.paymentIntents.retrieve>>);
    mockStripePaymentMethodsRetrieve.mockResolvedValue({
      id: "pm_1",
      type: "card",
      card: { brand: "visa", last4: "4242" },
    } as Awaited<ReturnType<typeof stripe.paymentMethods.retrieve>>);

    const result = await listWorkspaceInvoicesService(supabase, user, workspaceId, {});

    expect(mockStripePaymentIntentsRetrieve).toHaveBeenCalledWith("pi_1");
    expect(mockStripePaymentMethodsRetrieve).toHaveBeenCalledWith("pm_1");
    expect(result.invoices[0]?.paymentMethodSummary).toBe("Visa ···· 4242");
  });

  it("rejects invoice access for another customer", async () => {
    mockStripeInvoicesRetrieve.mockResolvedValue({
      id: "in_1",
      customer: "cus_other",
      hosted_invoice_url: "https://stripe.test/hosted",
    } as Awaited<ReturnType<typeof stripe.invoices.retrieve>>);

    await expect(
      getWorkspaceInvoiceService(supabase, user, workspaceId, "in_1")
    ).rejects.toBeInstanceOf(AppError);
  });

  it("returns hosted invoice url for owned invoices", async () => {
    mockStripeInvoicesRetrieve.mockResolvedValue({
      id: "in_1",
      customer: "cus_1",
      hosted_invoice_url: "https://stripe.test/hosted",
    } as Awaited<ReturnType<typeof stripe.invoices.retrieve>>);

    await expect(
      getInvoiceHostedUrlService(supabase, user, workspaceId, "in_1")
    ).resolves.toBe("https://stripe.test/hosted");
  });

  it("returns null upcoming invoice when Stripe has no upcoming invoice", async () => {
    mockStripeInvoicesCreatePreview.mockRejectedValue({ code: "invoice_upcoming_none" });

    await expect(
      getUpcomingInvoicePreviewService(supabase, user, workspaceId)
    ).resolves.toBeNull();
  });
});
