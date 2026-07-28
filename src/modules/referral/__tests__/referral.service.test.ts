import { createReferral, markReferralConverted } from "../referral.service";
import type { CreateReferralParams, Referral } from "../types";

jest.mock("../referral.repository", () => ({
  getReferralByReferredWorkspace: jest.fn(),
  insertReferral: jest.fn(),
  updateReferralConverted: jest.fn(),
}));

import {
  getReferralByReferredWorkspace,
  insertReferral,
  updateReferralConverted,
} from "../referral.repository";

const mockGetReferral = getReferralByReferredWorkspace as jest.MockedFunction<typeof getReferralByReferredWorkspace>;
const mockInsert = insertReferral as jest.MockedFunction<typeof insertReferral>;
const mockUpdateConverted = updateReferralConverted as jest.MockedFunction<typeof updateReferralConverted>;

const supabase = {} as Parameters<typeof createReferral>[0];

const baseReferral: Referral = {
  id: "ref-1",
  promo_code_id: "promo-1",
  referrer_user_id: "user-a",
  referrer_workspace_id: "ws-a",
  referred_user_id: "user-b",
  referred_workspace_id: "ws-b",
  subscription_id: null,
  status: "pending",
  reward_amount: null,
  reward_granted: false,
  created_at: "2024-01-01T00:00:00Z",
};

const baseParams: CreateReferralParams = {
  promoCodeId: "promo-1",
  referrerUserId: "user-a",
  referrerWorkspaceId: "ws-a",
  referredUserId: "user-b",
  referredWorkspaceId: "ws-b",
};

describe("createReferral", () => {
  beforeEach(() => jest.clearAllMocks());

  it("creates and returns referral when no existing referral", async () => {
    mockGetReferral.mockResolvedValueOnce(null);
    mockInsert.mockResolvedValueOnce(baseReferral);

    const result = await createReferral(supabase, baseParams);

    expect(result).toEqual(baseReferral);
    expect(mockInsert).toHaveBeenCalledWith(supabase, baseParams);
  });

  it("returns null and blocks self-referrals", async () => {
    const selfParams: CreateReferralParams = {
      ...baseParams,
      referrerUserId: "user-b",
      referredUserId: "user-b",
    };

    const result = await createReferral(supabase, selfParams);

    expect(result).toBeNull();
    expect(mockGetReferral).not.toHaveBeenCalled();
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("returns existing referral without inserting when already exists", async () => {
    mockGetReferral.mockResolvedValueOnce(baseReferral);

    const result = await createReferral(supabase, baseParams);

    expect(result).toEqual(baseReferral);
    expect(mockInsert).not.toHaveBeenCalled();
  });

  it("handles race condition: unique constraint error on insert fetches existing", async () => {
    mockGetReferral
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(baseReferral);
    mockInsert.mockRejectedValueOnce(new Error("unique constraint violation"));

    const result = await createReferral(supabase, baseParams);

    expect(result).toEqual(baseReferral);
    expect(mockGetReferral).toHaveBeenCalledTimes(2);
  });

  it("handles race condition with duplicate key error message", async () => {
    mockGetReferral
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(baseReferral);
    mockInsert.mockRejectedValueOnce(new Error("duplicate key value violates"));

    const result = await createReferral(supabase, baseParams);
    expect(result).toEqual(baseReferral);
  });

  it("propagates non-unique insert errors", async () => {
    mockGetReferral.mockResolvedValueOnce(null);
    mockInsert.mockRejectedValueOnce(new Error("connection timeout"));

    await expect(createReferral(supabase, baseParams)).rejects.toThrow("connection timeout");
  });
});

describe("markReferralConverted", () => {
  beforeEach(() => jest.clearAllMocks());

  it("calls updateReferralConverted with correct arguments", async () => {
    mockUpdateConverted.mockResolvedValueOnce(undefined);

    await markReferralConverted(supabase, {
      referredWorkspaceId: "ws-b",
      subscriptionId: "sub-1",
    });

    expect(mockUpdateConverted).toHaveBeenCalledWith(supabase, "ws-b", "sub-1");
  });

  it("is idempotent: safe to call multiple times", async () => {
    mockUpdateConverted.mockResolvedValue(undefined);

    await markReferralConverted(supabase, { referredWorkspaceId: "ws-b", subscriptionId: "sub-1" });
    await markReferralConverted(supabase, { referredWorkspaceId: "ws-b", subscriptionId: "sub-1" });

    expect(mockUpdateConverted).toHaveBeenCalledTimes(2);
  });

  it("propagates DB errors", async () => {
    mockUpdateConverted.mockRejectedValueOnce(new Error("DB error"));

    await expect(
      markReferralConverted(supabase, { referredWorkspaceId: "ws-b", subscriptionId: "sub-1" })
    ).rejects.toThrow("DB error");
  });
});
