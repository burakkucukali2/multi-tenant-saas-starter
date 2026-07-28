import {
  acceptInviteService,
  cleanupExpiredInvitesService,
  computeInviteStatus,
  deleteInviteService,
  getInvitesService,
  inviteMemberService,
  mapInviteError,
  resendInviteService,
  revokeInviteService,
  validateInviteTokenService,
} from "../invites.service";

jest.mock("../invites.repository", () => ({
  acceptInviteRPC: jest.fn(),
  cleanupExpiredInvitesRPC: jest.fn(),
  createInviteRPC: jest.fn(),
  getInviteById: jest.fn(),
  getInviteByToken: jest.fn(),
  getWorkspaceInvites: jest.fn(),
  hasPendingInvite: jest.fn(),
  hasWorkspaceMemberByEmail: jest.fn(),
  deleteInviteRPC: jest.fn(),
  resendInviteRPC: jest.fn(),
  revokeInviteRPC: jest.fn(),
}));

jest.mock("@lib/invite-token", () => ({
  generateInviteToken: jest.fn().mockReturnValue("test-token-64hex"),
  getInviteExpiry: jest.fn().mockReturnValue(new Date("2099-01-01T00:00:00Z")),
}));

jest.mock("@lib/email/resend", () => ({
  sendInviteEmail: jest.fn().mockResolvedValue(undefined),
}));

import {
  acceptInviteRPC,
  cleanupExpiredInvitesRPC,
  createInviteRPC,
  getInviteById,
  getInviteByToken,
  getWorkspaceInvites,
  hasPendingInvite,
  hasWorkspaceMemberByEmail,
  deleteInviteRPC,
  resendInviteRPC,
  revokeInviteRPC,
} from "../invites.repository";
import { sendInviteEmail } from "@lib/email/resend";

const mockHasPending = hasPendingInvite as jest.MockedFunction<typeof hasPendingInvite>;
const mockCreateInvite = createInviteRPC as jest.MockedFunction<typeof createInviteRPC>;
const mockGetInviteById = getInviteById as jest.MockedFunction<typeof getInviteById>;
const mockSendEmail = sendInviteEmail as jest.MockedFunction<typeof sendInviteEmail>;
const mockGetWorkspaceInvites = getWorkspaceInvites as jest.MockedFunction<typeof getWorkspaceInvites>;
const mockHasWorkspaceMember = hasWorkspaceMemberByEmail as jest.MockedFunction<
  typeof hasWorkspaceMemberByEmail
>;
const mockDeleteRPC = deleteInviteRPC as jest.MockedFunction<typeof deleteInviteRPC>;
const mockRevokeRPC = revokeInviteRPC as jest.MockedFunction<typeof revokeInviteRPC>;
const mockResendRPC = resendInviteRPC as jest.MockedFunction<typeof resendInviteRPC>;
const mockAcceptRPC = acceptInviteRPC as jest.MockedFunction<typeof acceptInviteRPC>;
const mockGetByToken = getInviteByToken as jest.MockedFunction<typeof getInviteByToken>;
const mockCleanup = cleanupExpiredInvitesRPC as jest.MockedFunction<typeof cleanupExpiredInvitesRPC>;

const inviteRecord = {
  id: "invite-1",
  email: "user@test.com",
  role: "admin" as const,
  workspace_id: "ws-1",
  token: "old-token",
  status: "pending" as const,
  invited_by: "user-2",
  accepted_at: null,
  accepted_by: null,
  revoked_at: null,
  revoked_by: null,
  expires_at: "2099-12-31T00:00:00Z",
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

const supabase = {
  from: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  single: jest.fn(),
} as unknown as Parameters<typeof inviteMemberService>[0];

describe("computeInviteStatus", () => {
  it("returns accepted when status is accepted", () => {
    expect(computeInviteStatus({ status: "accepted", expires_at: "2099-01-01" })).toBe("accepted");
  });

  it("returns revoked when status is revoked", () => {
    expect(computeInviteStatus({ status: "revoked", expires_at: "2099-01-01" })).toBe("revoked");
  });

  it("returns expired for past expiry when status is pending", () => {
    expect(computeInviteStatus({ status: "pending", expires_at: "2000-01-01" })).toBe("expired");
  });

  it("returns pending for future expiry when status is pending", () => {
    expect(computeInviteStatus({ status: "pending", expires_at: "2099-12-31" })).toBe("pending");
  });
});

describe("mapInviteError", () => {
  const cases: [string, string][] = [
    ["INVITE_ALREADY_PENDING", "INVITE_ALREADY_PENDING"],
    ["INVITE_NOT_FOUND", "INVITE_NOT_FOUND"],
    ["INVITE_ALREADY_ACCEPTED", "INVITE_ALREADY_ACCEPTED"],
    ["INVITE_REVOKED", "INVITE_REVOKED"],
    ["INVITE_EXPIRED", "INVITE_EXPIRED"],
    ["INVITE_NOT_PENDING", "INVITE_NOT_PENDING"],
    ["EMAIL_MISMATCH", "EMAIL_MISMATCH"],
    ["ALREADY_MEMBER", "ALREADY_MEMBER"],
    ["PROFILE_NOT_FOUND", "PROFILE_NOT_FOUND"],
    ["FORBIDDEN", "FORBIDDEN"],
  ];

  it.each(cases)("maps %s correctly", (input, expected) => {
    expect(mapInviteError(input)).toBe(expected);
  });

  it("returns UNKNOWN for unknown error codes", () => {
    expect(mapInviteError("some unexpected error")).toBe("UNKNOWN");
  });
});

describe("inviteMemberService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockHasWorkspaceMember.mockResolvedValue(false);
  });

  it("creates invite and sends email when no pending invite exists", async () => {
    mockHasPending.mockResolvedValueOnce(false);
    mockCreateInvite.mockResolvedValueOnce("invite-id-1");
    mockSendEmail.mockResolvedValueOnce(undefined);

    const result = await inviteMemberService(supabase, {
      workspaceId: "ws-1",
      workspaceName: "My Workspace",
      email: "  TEST@EXAMPLE.COM  ",
      role: "admin",
      inviterName: "Alice",
    });

    expect(result).toBe("invite-id-1");
    expect(mockHasPending).toHaveBeenCalledWith(supabase, "test@example.com", "ws-1");
    expect(mockHasWorkspaceMember).toHaveBeenCalledWith(supabase, "test@example.com", "ws-1");
    expect(mockCreateInvite).toHaveBeenCalledWith(supabase, expect.objectContaining({
      email: "test@example.com",
      role: "admin",
      workspace_id: "ws-1",
      token: "test-token-64hex",
    }));
    expect(mockSendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: "test@example.com",
      inviterName: "Alice",
      workspaceName: "My Workspace",
      token: "test-token-64hex",
    }));
  });

  it("throws INVITE_ALREADY_PENDING when duplicate invite exists", async () => {
    mockHasPending.mockResolvedValueOnce(true);

    await expect(
      inviteMemberService(supabase, {
        workspaceId: "ws-1",
        workspaceName: "My Workspace",
        email: "test@example.com",
        role: "member",
        inviterName: "Alice",
      })
    ).rejects.toThrow("INVITE_ALREADY_PENDING");

    expect(mockCreateInvite).not.toHaveBeenCalled();
    expect(mockSendEmail).not.toHaveBeenCalled();
  });

  it("does not create an invite or send email when the recipient is already a member", async () => {
    mockHasPending.mockResolvedValueOnce(false);
    mockHasWorkspaceMember.mockResolvedValueOnce(true);

    await expect(
      inviteMemberService(supabase, {
        workspaceId: "ws-1",
        workspaceName: "My Workspace",
        email: "member@example.com",
        role: "member",
        inviterName: "Alice",
      })
    ).rejects.toThrow("ALREADY_MEMBER");

    expect(mockCreateInvite).not.toHaveBeenCalled();
    expect(mockSendEmail).not.toHaveBeenCalled();
  });

  it("maps RPC errors through mapInviteError", async () => {
    mockHasPending.mockResolvedValueOnce(false);
    mockCreateInvite.mockRejectedValueOnce(new Error("ALREADY_MEMBER"));

    await expect(
      inviteMemberService(supabase, {
        workspaceId: "ws-1",
        workspaceName: "My Workspace",
        email: "test@example.com",
        role: "member",
        inviterName: "Alice",
      })
    ).rejects.toThrow("ALREADY_MEMBER");
  });

  it("normalizes email to lowercase and trimmed", async () => {
    mockHasPending.mockResolvedValueOnce(false);
    mockCreateInvite.mockResolvedValueOnce("invite-id-2");

    await inviteMemberService(supabase, {
      workspaceId: "ws-1",
      workspaceName: "WS",
      email: "  UPPER@CASE.COM  ",
      role: "member",
      inviterName: "Bob",
    });

    expect(mockHasPending).toHaveBeenCalledWith(supabase, "upper@case.com", "ws-1");
  });
});

describe("getInvitesService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns invites with computed status", async () => {
    const now = new Date();
    const futureDate = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    const pastDate = new Date(now.getTime() - 1000).toISOString();

    mockGetWorkspaceInvites.mockResolvedValueOnce([
      { id: "i-1", status: "pending", expires_at: futureDate, computedStatus: "pending" } as ReturnType<typeof getWorkspaceInvites> extends Promise<(infer T)[]> ? T : never,
      { id: "i-2", status: "pending", expires_at: pastDate, computedStatus: "pending" } as ReturnType<typeof getWorkspaceInvites> extends Promise<(infer T)[]> ? T : never,
    ]);

    const result = await getInvitesService(supabase, "ws-1");
    expect(result[0].computedStatus).toBe("pending");
    expect(result[1].computedStatus).toBe("expired");
  });

  it("returns empty array when no invites", async () => {
    mockGetWorkspaceInvites.mockResolvedValueOnce([]);
    const result = await getInvitesService(supabase, "ws-1");
    expect(result).toEqual([]);
  });
});

describe("revokeInviteService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("calls revokeInviteRPC", async () => {
    mockRevokeRPC.mockResolvedValueOnce(undefined);
    await revokeInviteService(supabase, "invite-1");
    expect(mockRevokeRPC).toHaveBeenCalledWith(supabase, "invite-1");
  });

  it("maps RPC error through mapInviteError", async () => {
    mockRevokeRPC.mockRejectedValueOnce(new Error("INVITE_NOT_FOUND"));
    await expect(revokeInviteService(supabase, "invite-1")).rejects.toThrow(
      "INVITE_NOT_FOUND"
    );
  });
});

describe("resendInviteService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockHasWorkspaceMember.mockResolvedValue(false);
  });

  it("resends invite and sends email", async () => {
    mockGetInviteById.mockResolvedValueOnce(inviteRecord);
    mockResendRPC.mockResolvedValueOnce(undefined);

    await resendInviteService(supabase, "invite-1", "My Workspace", "Alice");

    expect(mockResendRPC).toHaveBeenCalledWith(
      supabase,
      "invite-1",
      "test-token-64hex",
      expect.any(String)
    );
    expect(mockHasWorkspaceMember).toHaveBeenCalledWith(supabase, "user@test.com", "ws-1");
    expect(mockSendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: "user@test.com",
      token: "test-token-64hex",
    }));
  });

  it("throws when invite email not found after resend", async () => {
    mockGetInviteById.mockResolvedValueOnce(null);

    await expect(
      resendInviteService(supabase, "invite-1", "WS", "Alice")
    ).rejects.toThrow("INVITE_NOT_FOUND");

    expect(mockResendRPC).not.toHaveBeenCalled();
    expect(mockSendEmail).not.toHaveBeenCalled();
  });

  it("does not resend email when the invite recipient is already a member", async () => {
    mockGetInviteById.mockResolvedValueOnce(inviteRecord);
    mockHasWorkspaceMember.mockResolvedValueOnce(true);

    await expect(
      resendInviteService(supabase, "invite-1", "WS", "Alice")
    ).rejects.toThrow("ALREADY_MEMBER");

    expect(mockResendRPC).not.toHaveBeenCalled();
    expect(mockSendEmail).not.toHaveBeenCalled();
  });

  it("maps RPC error on resend", async () => {
    mockGetInviteById.mockResolvedValueOnce(inviteRecord);
    mockResendRPC.mockRejectedValueOnce(new Error("INVITE_NOT_FOUND"));
    await expect(
      resendInviteService(supabase, "invite-1", "WS", "Alice")
    ).rejects.toThrow("INVITE_NOT_FOUND");
  });
});

describe("acceptInviteService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("calls acceptInviteRPC with token", async () => {
    mockAcceptRPC.mockResolvedValueOnce(undefined);
    await acceptInviteService(supabase, "valid-token");
    expect(mockAcceptRPC).toHaveBeenCalledWith(supabase, "valid-token");
  });

  it("maps RPC error through mapInviteError", async () => {
    mockAcceptRPC.mockRejectedValueOnce(new Error("INVITE_EXPIRED"));
    await expect(acceptInviteService(supabase, "expired-token")).rejects.toThrow(
      "INVITE_EXPIRED"
    );
  });

  it("maps EMAIL_MISMATCH error", async () => {
    mockAcceptRPC.mockRejectedValueOnce(new Error("EMAIL_MISMATCH"));
    await expect(acceptInviteService(supabase, "token")).rejects.toThrow(
      "EMAIL_MISMATCH"
    );
  });
});

describe("validateInviteTokenService", () => {
  beforeEach(() => jest.clearAllMocks());

  const baseInvite = {
    id: "invite-1",
    email: "user@test.com",
    role: "admin" as const,
    workspace_id: "ws-1",
    token: "some-token",
    status: "pending" as const,
    invited_by: "user-2",
    accepted_at: null,
    accepted_by: null,
    revoked_at: null,
    revoked_by: null,
    expires_at: "2099-12-31T00:00:00Z",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  };

  it("returns invite with computed status for valid token", async () => {
    mockGetByToken.mockResolvedValueOnce(baseInvite);
    const result = await validateInviteTokenService(supabase, "valid-token");
    expect(result.computedStatus).toBe("pending");
    expect(result.id).toBe("invite-1");
  });

  it("throws INVITE_NOT_FOUND when token does not exist", async () => {
    mockGetByToken.mockResolvedValueOnce(null);
    await expect(validateInviteTokenService(supabase, "bad-token")).rejects.toThrow(
      "INVITE_NOT_FOUND"
    );
  });

  it("computes expired status for past expiry", async () => {
    mockGetByToken.mockResolvedValueOnce({
      ...baseInvite,
      expires_at: "2000-01-01T00:00:00Z",
    });
    const result = await validateInviteTokenService(supabase, "token");
    expect(result.computedStatus).toBe("expired");
  });
});

describe("deleteInviteService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("deletes archived invite via RPC", async () => {
    mockDeleteRPC.mockResolvedValueOnce(undefined);
    await deleteInviteService(supabase, "invite-1");
    expect(mockDeleteRPC).toHaveBeenCalledWith(supabase, "invite-1");
  });

  it("maps RPC errors", async () => {
    mockDeleteRPC.mockRejectedValueOnce(new Error("INVITE_NOT_ARCHIVED: cannot delete"));
    await expect(deleteInviteService(supabase, "invite-1")).rejects.toThrow("INVITE_NOT_ARCHIVED");
  });
});

describe("cleanupExpiredInvitesService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns number of cleaned invites", async () => {
    mockCleanup.mockResolvedValueOnce(5);
    const result = await cleanupExpiredInvitesService(supabase);
    expect(result).toBe(5);
  });

  it("returns 0 when no invites to clean", async () => {
    mockCleanup.mockResolvedValueOnce(0);
    const result = await cleanupExpiredInvitesService(supabase);
    expect(result).toBe(0);
  });
});
