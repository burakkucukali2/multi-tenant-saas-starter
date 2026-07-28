const mockMaybeSingle = jest.fn().mockResolvedValue({ data: { id: "invite-1" }, error: null });

jest.mock("@modules/auth/auth.service", () => ({
  profileNeedsPlatformOnboarding: jest.fn().mockResolvedValue(false),
}));

const mockCreateServiceRoleAuthAdmin = jest.fn();

jest.mock("@services/index", () => ({
  createServiceRoleDatabaseClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            gt: jest.fn(() => ({
              maybeSingle: mockMaybeSingle,
            })),
          })),
        })),
      })),
    })),
  })),
  createServiceRoleAuthAdminService: () => mockCreateServiceRoleAuthAdmin(),
}));

jest.mock("@modules/platform-admins/platform-admins.repository", () => ({
  adminListPlatformAdmins: jest.fn(),
  adminListPlatformAdminInvites: jest.fn(),
  createPlatformAdminInviteRPC: jest.fn(),
  acceptPlatformAdminInviteRPC: jest.fn(),
  acceptPendingPlatformAdminInviteRPC: jest.fn(),
  updatePlatformAdminRoleRPC: jest.fn(),
  disablePlatformAdminRPC: jest.fn(),
  enablePlatformAdminRPC: jest.fn(),
  removePlatformAdminRPC: jest.fn(),
  getPlatformAdminRemovalSnapshot: jest.fn(),
  getPlatformAdminInviteByTokenHash: jest.fn(),
  revokePlatformAdminInviteRPC: jest.fn(),
  deletePlatformAdminInviteRPC: jest.fn(),
  resendPlatformAdminInviteRPC: jest.fn(),
  deleteExpiredPlatformAdminInvitesRPC: jest.fn(),
}));

import {
  acceptPlatformAdminInviteService,
  assertPendingPlatformInviteEmailService,
  computePlatformInviteStatus,
  invitePlatformAdminService,
  listPlatformAdminInvitesService,
  listPlatformAdminsService,
  deletePlatformAdminInviteService,
  removePlatformAdminService,
  resendPlatformAdminInviteService,
  resolvePendingPlatformInviteService,
} from "@modules/platform-admins/platform-admins.service";
import {
  acceptPlatformAdminInviteRPC,
  acceptPendingPlatformAdminInviteRPC,
  adminListPlatformAdmins,
  adminListPlatformAdminInvites,
  createPlatformAdminInviteRPC,
  getPlatformAdminInviteByTokenHash,
  getPlatformAdminRemovalSnapshot,
  deletePlatformAdminInviteRPC,
  removePlatformAdminRPC,
  resendPlatformAdminInviteRPC,
} from "@modules/platform-admins/platform-admins.repository";
import { hashInviteToken } from "@lib/invite-token";

const supabase = {} as Parameters<typeof listPlatformAdminsService>[0];

const mockList = adminListPlatformAdmins as jest.MockedFunction<typeof adminListPlatformAdmins>;
const mockListInvites = adminListPlatformAdminInvites as jest.MockedFunction<
  typeof adminListPlatformAdminInvites
>;
const mockCreate = createPlatformAdminInviteRPC as jest.MockedFunction<
  typeof createPlatformAdminInviteRPC
>;
const mockAccept = acceptPlatformAdminInviteRPC as jest.MockedFunction<
  typeof acceptPlatformAdminInviteRPC
>;
const mockDeleteInvite = deletePlatformAdminInviteRPC as jest.MockedFunction<
  typeof deletePlatformAdminInviteRPC
>;
const mockResend = resendPlatformAdminInviteRPC as jest.MockedFunction<
  typeof resendPlatformAdminInviteRPC
>;
const mockGetInviteByHash = getPlatformAdminInviteByTokenHash as jest.MockedFunction<
  typeof getPlatformAdminInviteByTokenHash
>;
const mockRemove = removePlatformAdminRPC as jest.MockedFunction<typeof removePlatformAdminRPC>;
const mockSnapshot = getPlatformAdminRemovalSnapshot as jest.MockedFunction<
  typeof getPlatformAdminRemovalSnapshot
>;
const mockAcceptPending = acceptPendingPlatformAdminInviteRPC as jest.MockedFunction<
  typeof acceptPendingPlatformAdminInviteRPC
>;

describe("platform-admins.service", () => {
  beforeEach(() => jest.clearAllMocks());

  it("computePlatformInviteStatus returns expired for past pending invites", () => {
    const status = computePlatformInviteStatus({
      status: "pending",
      expires_at: new Date(Date.now() - 1000).toISOString(),
    });
    expect(status).toBe("expired");
  });

  it("listPlatformAdminsService returns repository result", async () => {
    mockList.mockResolvedValue({ total: 1, admins: [] });
    const result = await listPlatformAdminsService(supabase, {});
    expect(result.total).toBe(1);
  });

  it("listPlatformAdminInvitesService maps computed status", async () => {
    mockListInvites.mockResolvedValue({
      total: 1,
      invites: [
        {
          id: "1",
          email: "a@test.com",
          role: "platform_viewer",
          status: "pending",
          invited_by: "u1",
          accepted_at: null,
          accepted_by: null,
          revoked_at: null,
          revoked_by: null,
          expires_at: new Date(Date.now() + 86400000).toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ],
    });
    const result = await listPlatformAdminInvitesService(supabase);
    expect(result[0]?.computedStatus).toBe("pending");
  });

  it("invitePlatformAdminService returns invite id and token", async () => {
    mockCreate.mockResolvedValue("invite-id");
    const result = await invitePlatformAdminService(supabase, {
      email: "admin@test.com",
      role: "platform_viewer",
    });
    expect(result.inviteId).toBe("invite-id");
    expect(result.token).toHaveLength(64);
    expect(mockCreate).toHaveBeenCalledWith(
      supabase,
      expect.objectContaining({
        email: "admin@test.com",
        token_hash: hashInviteToken(result.token),
      })
    );
  });

  it("invitePlatformAdminService maps RPC errors", async () => {
    mockCreate.mockRejectedValue(new Error("INVITE_ALREADY_PENDING"));
    await expect(
      invitePlatformAdminService(supabase, {
        email: "admin@test.com",
        role: "platform_viewer",
      })
    ).rejects.toThrow("INVITE_ALREADY_PENDING");
  });

  it("invitePlatformAdminService maps existing user errors", async () => {
    mockCreate.mockRejectedValue(new Error("USER_ALREADY_EXISTS"));
    await expect(
      invitePlatformAdminService(supabase, {
        email: "existing@test.com",
        role: "platform_viewer",
      })
    ).rejects.toThrow("USER_ALREADY_EXISTS");
  });

  it("acceptPlatformAdminInviteService hashes token before RPC", async () => {
    mockAccept.mockResolvedValue(undefined);
    await acceptPlatformAdminInviteService(supabase, "abc");
    expect(mockAccept).toHaveBeenCalledWith(supabase, hashInviteToken("abc"));
  });

  it("assertPendingPlatformInviteEmailService succeeds for matching pending invite", async () => {
    mockGetInviteByHash.mockResolvedValueOnce({
      id: "invite-1",
      email: "admin@test.com",
      role: "platform_viewer",
      status: "pending",
      invited_by: "admin-1",
      accepted_at: null,
      accepted_by: null,
      revoked_at: null,
      revoked_by: null,
      expires_at: new Date(Date.now() + 86400000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    const invite = await assertPendingPlatformInviteEmailService(
      supabase,
      "token-abc",
      "Admin@Test.com"
    );

    expect(invite.email).toBe("admin@test.com");
    expect(mockGetInviteByHash).toHaveBeenCalledWith(supabase, hashInviteToken("token-abc"));
  });

  it("assertPendingPlatformInviteEmailService rejects email mismatch", async () => {
    mockGetInviteByHash.mockResolvedValueOnce({
      id: "invite-1",
      email: "admin@test.com",
      role: "platform_viewer",
      status: "pending",
      invited_by: "admin-1",
      accepted_at: null,
      accepted_by: null,
      revoked_at: null,
      revoked_by: null,
      expires_at: new Date(Date.now() + 86400000).toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    await expect(
      assertPendingPlatformInviteEmailService(supabase, "token-abc", "other@test.com")
    ).rejects.toThrow("EMAIL_MISMATCH");
  });

  it("resolvePendingPlatformInviteService accepts when pending invite exists", async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: { id: "invite-1" }, error: null });
    mockAcceptPending.mockResolvedValueOnce(true);

    const accepted = await resolvePendingPlatformInviteService(
      supabase,
      "user-1",
      "Admin@Test.com"
    );

    expect(accepted).toBe(true);
    expect(mockAcceptPending).toHaveBeenCalledWith(supabase);
  });

  it("resolvePendingPlatformInviteService returns false when onboarding incomplete", async () => {
    const { profileNeedsPlatformOnboarding } = jest.requireMock<{
      profileNeedsPlatformOnboarding: jest.Mock;
    }>("@modules/auth/auth.service");
    profileNeedsPlatformOnboarding.mockResolvedValueOnce(true);
    mockMaybeSingle.mockResolvedValueOnce({ data: { id: "invite-1" }, error: null });

    const accepted = await resolvePendingPlatformInviteService(
      supabase,
      "user-1",
      "admin@test.com"
    );

    expect(accepted).toBe(false);
    expect(mockAcceptPending).not.toHaveBeenCalled();
  });

  it("resolvePendingPlatformInviteService returns false when no pending invite", async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: null });

    const accepted = await resolvePendingPlatformInviteService(
      supabase,
      "user-1",
      "admin@test.com"
    );

    expect(accepted).toBe(false);
    expect(mockAcceptPending).not.toHaveBeenCalled();
  });

  it("resendPlatformAdminInviteService returns new token", async () => {
    mockResend.mockResolvedValue(undefined);
    const token = await resendPlatformAdminInviteService(supabase, "invite-id");
    expect(token).toHaveLength(64);
  });

  it("deletePlatformAdminInviteService deletes archived invite via RPC", async () => {
    mockDeleteInvite.mockResolvedValueOnce(undefined);
    await deletePlatformAdminInviteService(supabase, "invite-id");
    expect(mockDeleteInvite).toHaveBeenCalledWith(supabase, "invite-id");
  });

  it("removePlatformAdminService hard-deletes auth user after RPC", async () => {
    const deleteUser = jest.fn().mockResolvedValue({ data: {}, error: null });
    mockSnapshot.mockResolvedValue({
      platformAdmin: {
        id: "admin-id",
        user_id: "user-uuid",
        role: "platform_admin",
        created_by: null,
        invited_by: null,
        accepted_at: null,
        disabled_at: null,
        created_at: "2026-01-01T00:00:00Z",
      },
      profile: {
        id: "user-uuid",
        email: "admin@test.com",
        full_name: null,
        avatar_url: null,
        two_factor_enabled: false,
        is_banned: false,
        banned_at: null,
        banned_by: null,
        ban_reason: null,
        deleted_at: null,
        created_at: "2026-01-01T00:00:00Z",
      },
    });
    mockRemove.mockResolvedValue("user-uuid");
    mockCreateServiceRoleAuthAdmin.mockReturnValue({ deleteUser });
    await removePlatformAdminService(supabase, "admin-id", "actor-id");
    expect(mockRemove).toHaveBeenCalledWith(supabase, "admin-id", "actor-id", undefined);
    expect(deleteUser).toHaveBeenCalledWith("user-uuid", false);
  });

  it("removePlatformAdminService throws when auth delete fails", async () => {
    const deleteUser = jest.fn().mockResolvedValue({ data: {}, error: { message: "fail" } });
    mockSnapshot.mockResolvedValue({
      platformAdmin: {
        id: "admin-id",
        user_id: "user-uuid",
        role: "platform_admin",
        created_by: null,
        invited_by: null,
        accepted_at: null,
        disabled_at: null,
        created_at: "2026-01-01T00:00:00Z",
      },
      profile: {
        id: "user-uuid",
        email: "admin@test.com",
        full_name: null,
        avatar_url: null,
        two_factor_enabled: false,
        is_banned: false,
        banned_at: null,
        banned_by: null,
        ban_reason: null,
        deleted_at: null,
        created_at: "2026-01-01T00:00:00Z",
      },
    });
    mockRemove.mockResolvedValue("user-uuid");
    mockCreateServiceRoleAuthAdmin.mockReturnValue({ deleteUser });
    await expect(removePlatformAdminService(supabase, "admin-id", "actor-id")).rejects.toThrow(
      "AUTH_USER_DELETE_FAILED"
    );
  });
});
