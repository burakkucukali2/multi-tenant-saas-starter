jest.mock("@modules/password-reset/password-reset.repository");
jest.mock("@services/index", () => ({
  createServiceRoleAuthAdminService: jest.fn(),
  createEphemeralAuthService: jest.fn(),
}));
jest.mock("@lib/email/resend", () => ({
  sendPasswordResetEmail: jest.fn(),
  sendOAuthOnlyPasswordResetEmail: jest.fn(),
  sendPasswordChangedEmail: jest.fn(),
}));
jest.mock("bcryptjs", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

import {
  deleteActivePasswordResetTokensByUserId,
  getPasswordResetTokenByHash,
  getProfileIdByEmail,
  getRecentPasswordHistory,
  insertPasswordResetToken,
} from "@modules/password-reset/password-reset.repository";
import { createEphemeralAuthService, createServiceRoleAuthAdminService } from "@services/index";
import bcrypt from "bcryptjs";

import { sendPasswordResetEmail } from "@lib/email/resend";
import { hashPasswordResetToken } from "@lib/password-reset-token";

import {
  checkPasswordResetRateLimit,
  completePasswordResetService,
  requestPasswordResetService,
  validatePasswordResetTokenService,
} from "../password-reset.service";

const mockGetProfileIdByEmail = getProfileIdByEmail as jest.MockedFunction<
  typeof getProfileIdByEmail
>;
const mockDeleteActivePasswordResetTokensByUserId =
  deleteActivePasswordResetTokensByUserId as jest.MockedFunction<
    typeof deleteActivePasswordResetTokensByUserId
  >;
const mockInsertPasswordResetToken = insertPasswordResetToken as jest.MockedFunction<
  typeof insertPasswordResetToken
>;
const mockGetPasswordResetTokenByHash = getPasswordResetTokenByHash as jest.MockedFunction<
  typeof getPasswordResetTokenByHash
>;
const mockGetRecentPasswordHistory = getRecentPasswordHistory as jest.MockedFunction<
  typeof getRecentPasswordHistory
>;
const mockCreateServiceRoleAuthAdmin = createServiceRoleAuthAdminService as jest.MockedFunction<
  typeof createServiceRoleAuthAdminService
>;
const mockCreateEphemeralAuthService = createEphemeralAuthService as jest.MockedFunction<
  typeof createEphemeralAuthService
>;
const mockSendPasswordResetEmail = sendPasswordResetEmail as jest.MockedFunction<
  typeof sendPasswordResetEmail
>;
const mockBcryptCompare = bcrypt.compare as jest.MockedFunction<typeof bcrypt.compare>;

const supabase = {} as Parameters<typeof requestPasswordResetService>[0];

describe("password-reset.service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  });

  describe("checkPasswordResetRateLimit", () => {
    it("allows requests under the email and IP limits", () => {
      expect(checkPasswordResetRateLimit("user@example.com", "1.2.3.4")).toBe(true);
      expect(checkPasswordResetRateLimit("user@example.com", "1.2.3.4")).toBe(true);
      expect(checkPasswordResetRateLimit("user@example.com", "1.2.3.4")).toBe(true);
    });
  });

  describe("requestPasswordResetService", () => {
    it("returns ok when profile does not exist without sending email", async () => {
      mockGetProfileIdByEmail.mockResolvedValue(null);

      const result = await requestPasswordResetService(supabase, {
        email: "missing@example.com",
        locale: "en",
        requestIp: "1.2.3.4",
      });

      expect(result).toEqual({ ok: true });
      expect(mockSendPasswordResetEmail).not.toHaveBeenCalled();
    });

    it("creates a token and sends reset email for password accounts", async () => {
      mockGetProfileIdByEmail.mockResolvedValue("user-1");
      mockCreateServiceRoleAuthAdmin.mockReturnValue({
        getUserById: jest.fn().mockResolvedValue({
          data: {
            user: {
              id: "user-1",
              email: "user@example.com",
              identities: [{ provider: "email" }],
            },
          },
          error: null,
        }),
      } as never);

      const result = await requestPasswordResetService(supabase, {
        email: "password-user@example.com",
        locale: "en",
        requestIp: "9.9.9.9",
      });

      expect(result).toEqual({ ok: true });
      expect(mockDeleteActivePasswordResetTokensByUserId).toHaveBeenCalledWith(supabase, "user-1");
      expect(mockInsertPasswordResetToken).toHaveBeenCalled();
      expect(mockSendPasswordResetEmail).toHaveBeenCalled();
    });
  });

  describe("validatePasswordResetTokenService", () => {
    it("returns expired for expired tokens", async () => {
      mockGetPasswordResetTokenByHash.mockResolvedValue({
        id: "token-1",
        user_id: "user-1",
        token_hash: hashPasswordResetToken("abc"),
        expires_at: new Date(Date.now() - 1000).toISOString(),
        used_at: null,
        request_ip: null,
        created_at: new Date().toISOString(),
      });

      const result = await validatePasswordResetTokenService(supabase, "abc");
      expect(result).toEqual({ valid: false, reason: "expired" });
    });

    it("returns valid for active tokens", async () => {
      mockGetPasswordResetTokenByHash.mockResolvedValue({
        id: "token-1",
        user_id: "user-1",
        token_hash: hashPasswordResetToken("abc"),
        expires_at: new Date(Date.now() + 60_000).toISOString(),
        used_at: null,
        request_ip: null,
        created_at: new Date().toISOString(),
      });

      const result = await validatePasswordResetTokenService(supabase, "abc");
      expect(result).toEqual({ valid: true, userId: "user-1", tokenId: "token-1" });
    });
  });

  describe("completePasswordResetService", () => {
    it("rejects reused passwords from history", async () => {
      mockGetPasswordResetTokenByHash.mockResolvedValue({
        id: "token-1",
        user_id: "user-1",
        token_hash: hashPasswordResetToken("abc"),
        expires_at: new Date(Date.now() + 60_000).toISOString(),
        used_at: null,
        request_ip: null,
        created_at: new Date().toISOString(),
      });
      mockCreateServiceRoleAuthAdmin.mockReturnValue({
        getUserById: jest.fn().mockResolvedValue({
          data: {
            user: {
              id: "user-1",
              email: "user@example.com",
            },
          },
          error: null,
        }),
      } as never);
      mockGetRecentPasswordHistory.mockResolvedValue([
        {
          id: "history-1",
          user_id: "user-1",
          password_hash: "hash",
          created_at: new Date().toISOString(),
        },
      ]);
      mockBcryptCompare.mockResolvedValue(true as never);
      mockCreateEphemeralAuthService.mockReturnValue({
        signInWithPassword: jest.fn().mockResolvedValue({ data: { session: null }, error: { message: "bad" } }),
        signOut: jest.fn().mockResolvedValue({ data: {}, error: null }),
      } as never);

      const result = await completePasswordResetService(supabase, {
        token: "abc",
        password: "NewPassword123!",
        locale: "en",
      });

      expect(result).toEqual({ ok: false, error: "password_reused" });
    });
  });
});
