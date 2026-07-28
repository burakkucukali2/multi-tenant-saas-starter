jest.mock("@lib/super-admin/config", () => ({
  getSuperAdminEmail: jest.fn(),
  isSuperAdminDesignatedEmail: jest.fn(),
}));

jest.mock("@lib/super-admin/bootstrap.repository", () => ({
  bootstrapSuperAdminRPC: jest.fn(),
  getSuperAdminUserId: jest.fn(),
  getUserMembershipCount: jest.fn(),
  getBootstrapProfile: jest.fn(),
  insertSuperAdminRow: jest.fn(),
  insertBootstrapAuditLog: jest.fn(),
}));

jest.mock("@services/index", () => ({
  createServiceRoleDatabaseClient: jest.fn(() => ({})),
}));

import { getSuperAdminEmail, isSuperAdminDesignatedEmail } from "@lib/super-admin/config";
import {
  bootstrapSuperAdminRPC,
  getBootstrapProfile,
  getSuperAdminUserId,
  getUserMembershipCount,
  insertBootstrapAuditLog,
  insertSuperAdminRow,
} from "@lib/super-admin/bootstrap.repository";
import { tryBootstrapSuperAdminService } from "@lib/super-admin/bootstrap.service";

const mockGetSuperAdminEmail = getSuperAdminEmail as jest.MockedFunction<typeof getSuperAdminEmail>;
const mockIsDesignated = isSuperAdminDesignatedEmail as jest.MockedFunction<
  typeof isSuperAdminDesignatedEmail
>;
const mockGetSuperAdminUserId = getSuperAdminUserId as jest.MockedFunction<
  typeof getSuperAdminUserId
>;
const mockBootstrapRPC = bootstrapSuperAdminRPC as jest.MockedFunction<typeof bootstrapSuperAdminRPC>;
const mockGetUserMembershipCount = getUserMembershipCount as jest.MockedFunction<
  typeof getUserMembershipCount
>;
const mockGetBootstrapProfile = getBootstrapProfile as jest.MockedFunction<typeof getBootstrapProfile>;
const mockInsertSuperAdminRow = insertSuperAdminRow as jest.MockedFunction<typeof insertSuperAdminRow>;
const mockInsertBootstrapAuditLog = insertBootstrapAuditLog as jest.MockedFunction<
  typeof insertBootstrapAuditLog
>;

describe("tryBootstrapSuperAdminService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("skips when bootstrap is disabled", async () => {
    mockGetSuperAdminEmail.mockReturnValue(null);

    const result = await tryBootstrapSuperAdminService("user-1", "a@test.com");

    expect(result).toBe("skipped");
    expect(mockBootstrapRPC).not.toHaveBeenCalled();
  });

  it("skips when email is not designated", async () => {
    mockGetSuperAdminEmail.mockReturnValue("admin@example.com");
    mockIsDesignated.mockReturnValue(false);

    const result = await tryBootstrapSuperAdminService("user-1", "other@example.com");

    expect(result).toBe("skipped");
  });

  it("bootstraps designated user when no super admin exists", async () => {
    mockGetSuperAdminEmail.mockReturnValue("admin@example.com");
    mockIsDesignated.mockReturnValue(true);
    mockGetSuperAdminUserId.mockResolvedValue(null);
    mockBootstrapRPC.mockResolvedValue("created");

    const result = await tryBootstrapSuperAdminService("user-1", "admin@example.com");

    expect(result).toBe("bootstrapped");
    expect(mockBootstrapRPC).toHaveBeenCalledWith({}, "user-1", "admin@example.com");
  });

  it("returns conflict when another user holds super admin seat", async () => {
    mockGetSuperAdminEmail.mockReturnValue("admin@example.com");
    mockIsDesignated.mockReturnValue(true);
    mockGetSuperAdminUserId.mockResolvedValue("other-user");

    const result = await tryBootstrapSuperAdminService("user-1", "admin@example.com");

    expect(result).toBe("conflict");
    expect(mockBootstrapRPC).not.toHaveBeenCalled();
  });

  it("falls back when RPC fails with audit actor required", async () => {
    mockGetSuperAdminEmail.mockReturnValue("admin@example.com");
    mockIsDesignated.mockReturnValue(true);
    mockGetSuperAdminUserId.mockResolvedValue(null);
    mockBootstrapRPC.mockRejectedValue(new Error("FORBIDDEN: audit actor required"));
    mockGetUserMembershipCount.mockResolvedValue(0);
    mockGetBootstrapProfile.mockResolvedValue({
      email: "admin@example.com",
      is_banned: false,
      deleted_at: null,
    });
    mockInsertSuperAdminRow.mockResolvedValue(undefined);
    mockInsertBootstrapAuditLog.mockResolvedValue(undefined);

    const result = await tryBootstrapSuperAdminService("user-1", "admin@example.com");

    expect(result).toBe("bootstrapped");
    expect(mockInsertSuperAdminRow).toHaveBeenCalledWith({}, "user-1");
    expect(mockInsertBootstrapAuditLog).toHaveBeenCalledWith(
      {},
      "user-1",
      "admin@example.com"
    );
  });
});
