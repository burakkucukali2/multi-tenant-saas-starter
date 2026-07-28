import {
  deleteOtpById,
  deleteOtpByUserId,
  disableTwoFactor,
  enableTwoFactor,
  getOtpByUserId,
  getTwoFactorEnabled,
  getTwoFactorEnabledByEmail,
  insertOtpCode,
} from "@modules/otp/otp.repository";
import {
  checkPreAuthTwoFactorService,
  disableTwoFactorService,
  enableTwoFactorService,
  generateOtp,
  getTwoFactorStatusService,
  hashOtp,
  issueOtpService,
  verifyOtpService,
} from "@modules/otp/otp.service";

jest.mock("@modules/otp/otp.repository", () => ({
  deleteOtpById: jest.fn(),
  deleteOtpByUserId: jest.fn(),
  disableTwoFactor: jest.fn(),
  enableTwoFactor: jest.fn(),
  getOtpByUserId: jest.fn(),
  getTwoFactorEnabled: jest.fn(),
  getTwoFactorEnabledByEmail: jest.fn(),
  insertOtpCode: jest.fn(),
}));

const mockDeleteOtpById = deleteOtpById as jest.MockedFunction<typeof deleteOtpById>;
const mockDeleteOtpByUserId = deleteOtpByUserId as jest.MockedFunction<typeof deleteOtpByUserId>;
const mockDisableTwoFactor = disableTwoFactor as jest.MockedFunction<typeof disableTwoFactor>;
const mockEnableTwoFactor = enableTwoFactor as jest.MockedFunction<typeof enableTwoFactor>;
const mockGetOtpByUserId = getOtpByUserId as jest.MockedFunction<typeof getOtpByUserId>;
const mockGetTwoFactorEnabled = getTwoFactorEnabled as jest.MockedFunction<
  typeof getTwoFactorEnabled
>;
const mockGetTwoFactorEnabledByEmail = getTwoFactorEnabledByEmail as jest.MockedFunction<
  typeof getTwoFactorEnabledByEmail
>;
const mockInsertOtpCode = insertOtpCode as jest.MockedFunction<typeof insertOtpCode>;

const supabase = {
  from: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  eq: jest.fn().mockResolvedValue({ error: null }),
} as unknown as Parameters<typeof issueOtpService>[0];

const FUTURE = new Date(Date.now() + 60_000).toISOString();
const PAST = new Date(Date.now() - 1000).toISOString();

const makeRecord = (
  overrides: Partial<{
    id: string;
    user_id: string;
    code_hash: string;
    expires_at: string;
    attempts: number;
    created_at: string;
  }> = {}
) => ({
  id: "otp-1",
  user_id: "user-1",
  code_hash: hashOtp("123456"),
  expires_at: FUTURE,
  attempts: 0,
  created_at: new Date().toISOString(),
  ...overrides,
});

// ─── generateOtp ─────────────────────────────────────────────────────────────

describe("generateOtp", () => {
  it("returns a 6-digit numeric string", () => {
    const otp = generateOtp();
    expect(otp).toMatch(/^\d{6}$/);
  });

  it("returns values in range 100000–999999", () => {
    for (let i = 0; i < 20; i++) {
      const n = parseInt(generateOtp(), 10);
      expect(n).toBeGreaterThanOrEqual(100000);
      expect(n).toBeLessThanOrEqual(999999);
    }
  });
});

// ─── hashOtp ─────────────────────────────────────────────────────────────────

describe("hashOtp", () => {
  it("returns a 64-char hex SHA-256 string", () => {
    expect(hashOtp("123456")).toMatch(/^[a-f0-9]{64}$/);
  });

  it("is deterministic", () => {
    expect(hashOtp("123456")).toBe(hashOtp("123456"));
  });

  it("produces different hashes for different inputs", () => {
    expect(hashOtp("123456")).not.toBe(hashOtp("654321"));
  });

  it("trims before hashing is NOT done at hash level", () => {
    expect(hashOtp(" 123456")).not.toBe(hashOtp("123456"));
  });
});

// ─── issueOtpService ─────────────────────────────────────────────────────────

describe("issueOtpService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("deletes existing OTP, inserts new one, and returns a 6-digit code", async () => {
    mockDeleteOtpByUserId.mockResolvedValueOnce(undefined);
    mockInsertOtpCode.mockResolvedValueOnce(undefined);

    const otp = await issueOtpService(supabase, "user-1");

    expect(otp).toMatch(/^\d{6}$/);
    expect(mockDeleteOtpByUserId).toHaveBeenCalledWith(supabase, "user-1");
    expect(mockInsertOtpCode).toHaveBeenCalledWith(
      supabase,
      expect.objectContaining({
        user_id: "user-1",
        code_hash: hashOtp(otp),
      })
    );
  });

  it("sets expires_at roughly 60s in the future", async () => {
    mockDeleteOtpByUserId.mockResolvedValueOnce(undefined);
    mockInsertOtpCode.mockResolvedValueOnce(undefined);

    const before = Date.now();
    await issueOtpService(supabase, "user-1");
    const after = Date.now();

    const insertCall = mockInsertOtpCode.mock.calls[0][1];
    const expiresAt = new Date(insertCall.expires_at).getTime();
    expect(expiresAt).toBeGreaterThanOrEqual(before + 59_000);
    expect(expiresAt).toBeLessThanOrEqual(after + 61_000);
  });

  it("propagates repository error from deleteOtpByUserId", async () => {
    mockDeleteOtpByUserId.mockRejectedValueOnce(new Error("DB error"));
    await expect(issueOtpService(supabase, "user-1")).rejects.toThrow("DB error");
  });

  it("propagates repository error from insertOtpCode", async () => {
    mockDeleteOtpByUserId.mockResolvedValueOnce(undefined);
    mockInsertOtpCode.mockRejectedValueOnce(new Error("Insert failed"));
    await expect(issueOtpService(supabase, "user-1")).rejects.toThrow("Insert failed");
  });
});

// ─── verifyOtpService ────────────────────────────────────────────────────────

describe("verifyOtpService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns not_found when no OTP record exists", async () => {
    mockGetOtpByUserId.mockResolvedValueOnce(null);
    const result = await verifyOtpService(supabase, "user-1", "123456");
    expect(result).toEqual({ success: false, reason: "not_found" });
  });

  it("returns expired and deletes the record when OTP is past expiry", async () => {
    mockGetOtpByUserId.mockResolvedValueOnce(makeRecord({ expires_at: PAST }));
    mockDeleteOtpById.mockResolvedValueOnce(undefined);

    const result = await verifyOtpService(supabase, "user-1", "123456");

    expect(result).toEqual({ success: false, reason: "expired" });
    expect(mockDeleteOtpById).toHaveBeenCalledWith(supabase, "otp-1");
  });

  it("returns too_many_attempts when attempts >= 5", async () => {
    mockGetOtpByUserId.mockResolvedValueOnce(makeRecord({ attempts: 5 }));
    const result = await verifyOtpService(supabase, "user-1", "123456");
    expect(result).toEqual({ success: false, reason: "too_many_attempts" });
  });

  it("returns invalid and increments attempts for wrong code", async () => {
    mockGetOtpByUserId.mockResolvedValueOnce(makeRecord({ attempts: 1 }));

    const fromMock = {
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({ error: null }),
    };
    const supabaseWithFrom = {
      from: jest.fn().mockReturnValue(fromMock),
    } as unknown as typeof supabase;

    const result = await verifyOtpService(supabaseWithFrom, "user-1", "000000");

    expect(result).toEqual({ success: false, reason: "invalid" });
    expect(fromMock.update).toHaveBeenCalledWith({ attempts: 2 });
  });

  it("trims whitespace from code before hashing", async () => {
    const otp = "123456";
    mockGetOtpByUserId.mockResolvedValueOnce(makeRecord({ code_hash: hashOtp(otp) }));
    mockDeleteOtpById.mockResolvedValueOnce(undefined);

    const result = await verifyOtpService(supabase, "user-1", "  123456  ");
    expect(result).toEqual({ success: true });
  });

  it("returns success and deletes record for correct code", async () => {
    const otp = "123456";
    mockGetOtpByUserId.mockResolvedValueOnce(makeRecord({ code_hash: hashOtp(otp) }));
    mockDeleteOtpById.mockResolvedValueOnce(undefined);

    const result = await verifyOtpService(supabase, "user-1", otp);

    expect(result).toEqual({ success: true });
    expect(mockDeleteOtpById).toHaveBeenCalledWith(supabase, "otp-1");
  });

  it("propagates supabase error when incrementing attempts", async () => {
    mockGetOtpByUserId.mockResolvedValueOnce(makeRecord({ attempts: 1 }));

    const fromMock = {
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockResolvedValue({ error: new Error("Update failed") }),
    };
    const supabaseWithFrom = {
      from: jest.fn().mockReturnValue(fromMock),
    } as unknown as typeof supabase;

    await expect(verifyOtpService(supabaseWithFrom, "user-1", "000000")).rejects.toThrow(
      "Update failed"
    );
  });
});

// ─── enableTwoFactorService ───────────────────────────────────────────────────

describe("enableTwoFactorService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("delegates to enableTwoFactor repository", async () => {
    mockEnableTwoFactor.mockResolvedValueOnce(undefined);
    await enableTwoFactorService(supabase, "user-1");
    expect(mockEnableTwoFactor).toHaveBeenCalledWith(supabase, "user-1");
  });

  it("propagates repository error", async () => {
    mockEnableTwoFactor.mockRejectedValueOnce(new Error("DB error"));
    await expect(enableTwoFactorService(supabase, "user-1")).rejects.toThrow("DB error");
  });
});

// ─── disableTwoFactorService ──────────────────────────────────────────────────

describe("disableTwoFactorService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("delegates to disableTwoFactor repository", async () => {
    mockDisableTwoFactor.mockResolvedValueOnce(undefined);
    await disableTwoFactorService(supabase, "user-1");
    expect(mockDisableTwoFactor).toHaveBeenCalledWith(supabase, "user-1");
  });

  it("propagates repository error", async () => {
    mockDisableTwoFactor.mockRejectedValueOnce(new Error("DB error"));
    await expect(disableTwoFactorService(supabase, "user-1")).rejects.toThrow("DB error");
  });
});

// ─── getTwoFactorStatusService ────────────────────────────────────────────────

describe("getTwoFactorStatusService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns true when 2FA is enabled", async () => {
    mockGetTwoFactorEnabled.mockResolvedValueOnce(true);
    const result = await getTwoFactorStatusService(supabase, "user-1");
    expect(result).toBe(true);
  });

  it("returns false when 2FA is disabled", async () => {
    mockGetTwoFactorEnabled.mockResolvedValueOnce(false);
    const result = await getTwoFactorStatusService(supabase, "user-1");
    expect(result).toBe(false);
  });

  it("propagates repository error", async () => {
    mockGetTwoFactorEnabled.mockRejectedValueOnce(new Error("DB error"));
    await expect(getTwoFactorStatusService(supabase, "user-1")).rejects.toThrow("DB error");
  });
});

// ─── checkPreAuthTwoFactorService ────────────────────────────────────────────

describe("checkPreAuthTwoFactorService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns requires2fa: false with noProfile when email not found", async () => {
    mockGetTwoFactorEnabledByEmail.mockResolvedValueOnce(null);
    const result = await checkPreAuthTwoFactorService(supabase, "unknown@example.com");
    expect(result).toEqual({ requires2fa: false, noProfile: true });
  });

  it("returns requires2fa: false when profile exists but 2FA disabled", async () => {
    mockGetTwoFactorEnabledByEmail.mockResolvedValueOnce({ userId: "user-1", enabled: false });
    const result = await checkPreAuthTwoFactorService(supabase, "user@example.com");
    expect(result).toEqual({ requires2fa: false });
  });

  it("returns requires2fa: true with userId when 2FA enabled", async () => {
    mockGetTwoFactorEnabledByEmail.mockResolvedValueOnce({ userId: "user-1", enabled: true });
    const result = await checkPreAuthTwoFactorService(supabase, "user@example.com");
    expect(result).toEqual({ requires2fa: true, userId: "user-1" });
  });

  it("propagates repository error", async () => {
    mockGetTwoFactorEnabledByEmail.mockRejectedValueOnce(new Error("DB error"));
    await expect(checkPreAuthTwoFactorService(supabase, "user@example.com")).rejects.toThrow(
      "DB error"
    );
  });
});
