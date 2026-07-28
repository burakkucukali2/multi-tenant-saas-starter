jest.mock("@lib/stripe/client", () => ({
  stripe: {
    webhooks: { constructEvent: jest.fn() },
  },
}));

const mockInsert = jest.fn();
const mockDeleteEq = jest.fn();

jest.mock("@services/index", () => ({
  createServiceRoleDatabaseClient: jest.fn(() => ({
    from: jest.fn(() => ({
      insert: mockInsert,
      delete: jest.fn(() => ({ eq: mockDeleteEq })),
    })),
  })),
}));

import {
  releaseStripeEvent,
  tryAcquireStripeEvent,
} from "@modules/billing/webhook/stripe-webhook.helpers";

describe("tryAcquireStripeEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockInsert.mockResolvedValue({ error: null });
    mockDeleteEq.mockResolvedValue({ error: null });
  });

  it("returns true when insert succeeds", async () => {
    await expect(tryAcquireStripeEvent("evt_1")).resolves.toBe(true);
    expect(mockInsert).toHaveBeenCalledWith({ id: "evt_1" });
  });

  it("returns false on unique violation", async () => {
    mockInsert.mockResolvedValue({ error: { code: "23505" } });

    await expect(tryAcquireStripeEvent("evt_1")).resolves.toBe(false);
  });

  it("throws on non-unique insert errors", async () => {
    mockInsert.mockResolvedValue({ error: { code: "42501", message: "denied" } });

    await expect(tryAcquireStripeEvent("evt_1")).rejects.toEqual({
      code: "42501",
      message: "denied",
    });
  });
});

describe("releaseStripeEvent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDeleteEq.mockResolvedValue({ error: null });
  });

  it("deletes the event row", async () => {
    await releaseStripeEvent("evt_1");

    expect(mockDeleteEq).toHaveBeenCalledWith("id", "evt_1");
  });

  it("throws when delete fails", async () => {
    mockDeleteEq.mockResolvedValue({ error: { message: "delete failed" } });

    await expect(releaseStripeEvent("evt_1")).rejects.toEqual({ message: "delete failed" });
  });
});
