import {
  createWorkspaceService,
  deleteWorkspaceService,
  getWorkspaceMembersService,
  getUserWorkspacesService,
  removeMemberService,
  updateMemberRoleService,
  updateWorkspaceNameService,
  userHasWorkspace,
} from "../workspace.service";

jest.mock("@lib/slug", () => ({
  generateWorkspaceSlug: jest.fn().mockReturnValue("my-workspace-abc123"),
}));

jest.mock("../workspace.repository", () => ({
  createWorkspaceRPC: jest.fn(),
  deleteWorkspaceRPC: jest.fn(),
  getUserWorkspaces: jest.fn(),
  getWorkspaceMembers: jest.fn(),
  getMembershipById: jest.fn(),
  updateMemberRole: jest.fn(),
  updateWorkspaceName: jest.fn(),
  removeMember: jest.fn(),
}));

jest.mock("@lib/rbac", () => ({
  requirePermission: jest.fn(),
}));

import {
  createWorkspaceRPC,
  deleteWorkspaceRPC,
  getMembershipById,
  getUserWorkspaces,
  getWorkspaceMembers,
  removeMember,
  updateMemberRole,
  updateWorkspaceName,
} from "../workspace.repository";
import { requirePermission } from "@lib/rbac";

const mockCreate = createWorkspaceRPC as jest.MockedFunction<typeof createWorkspaceRPC>;
const mockDelete = deleteWorkspaceRPC as jest.MockedFunction<typeof deleteWorkspaceRPC>;
const mockGetUserWorkspaces = getUserWorkspaces as jest.MockedFunction<typeof getUserWorkspaces>;
const mockGetMembers = getWorkspaceMembers as jest.MockedFunction<typeof getWorkspaceMembers>;
const mockGetMembership = getMembershipById as jest.MockedFunction<typeof getMembershipById>;
const mockUpdateRole = updateMemberRole as jest.MockedFunction<typeof updateMemberRole>;
const mockUpdateName = updateWorkspaceName as jest.MockedFunction<typeof updateWorkspaceName>;
const mockRemoveMember = removeMember as jest.MockedFunction<typeof removeMember>;
const mockRequirePermission = requirePermission as jest.MockedFunction<typeof requirePermission>;

const supabase = {} as Parameters<typeof createWorkspaceService>[0];

describe("createWorkspaceService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("creates workspace and returns id and slug", async () => {
    mockCreate.mockResolvedValueOnce("workspace-id-1");
    const result = await createWorkspaceService(supabase, "My Workspace");
    expect(result).toEqual({ id: "workspace-id-1", slug: "my-workspace-abc123" });
    expect(mockCreate).toHaveBeenCalledWith(supabase, "My Workspace", "my-workspace-abc123");
  });

  it("propagates RPC error", async () => {
    mockCreate.mockRejectedValueOnce(new Error("RPC failed"));
    await expect(createWorkspaceService(supabase, "My Workspace")).rejects.toThrow("RPC failed");
  });
});

describe("deleteWorkspaceService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("calls deleteWorkspaceRPC with workspaceId", async () => {
    mockDelete.mockResolvedValueOnce(undefined);
    await deleteWorkspaceService(supabase, "ws-1");
    expect(mockDelete).toHaveBeenCalledWith(supabase, "ws-1");
  });

  it("propagates RPC error", async () => {
    mockDelete.mockRejectedValueOnce(new Error("delete failed"));
    await expect(deleteWorkspaceService(supabase, "ws-1")).rejects.toThrow("delete failed");
  });
});

describe("getUserWorkspacesService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns user workspaces", async () => {
    const workspaces = [{ id: "ws-1", name: "Test", slug: "test" }];
    mockGetUserWorkspaces.mockResolvedValueOnce(workspaces as ReturnType<typeof getUserWorkspaces> extends Promise<infer T> ? T : never);
    const result = await getUserWorkspacesService(supabase, "user-1");
    expect(result).toEqual(workspaces);
  });

  it("returns empty array when user has no workspaces", async () => {
    mockGetUserWorkspaces.mockResolvedValueOnce([]);
    const result = await getUserWorkspacesService(supabase, "user-1");
    expect(result).toEqual([]);
  });
});

describe("userHasWorkspace", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns true when user has workspaces", async () => {
    mockGetUserWorkspaces.mockResolvedValueOnce([{ id: "ws-1", name: "T", slug: "t" }] as ReturnType<typeof getUserWorkspaces> extends Promise<infer T> ? T : never);
    expect(await userHasWorkspace(supabase, "user-1")).toBe(true);
  });

  it("returns false when user has no workspaces", async () => {
    mockGetUserWorkspaces.mockResolvedValueOnce([]);
    expect(await userHasWorkspace(supabase, "user-1")).toBe(false);
  });
});

describe("updateWorkspaceNameService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("updates workspace name with trimmed value", async () => {
    mockUpdateName.mockResolvedValueOnce(undefined);
    await updateWorkspaceNameService(supabase, "ws-1", "  New Name  ");
    expect(mockUpdateName).toHaveBeenCalledWith(supabase, "ws-1", "New Name");
  });

  it("throws when name is empty", async () => {
    await expect(updateWorkspaceNameService(supabase, "ws-1", "")).rejects.toThrow(
      "Workspace name cannot be empty"
    );
    expect(mockUpdateName).not.toHaveBeenCalled();
  });

  it("throws when name is only whitespace", async () => {
    await expect(updateWorkspaceNameService(supabase, "ws-1", "   ")).rejects.toThrow(
      "Workspace name cannot be empty"
    );
  });

  it("propagates DB error", async () => {
    mockUpdateName.mockRejectedValueOnce(new Error("update error"));
    await expect(updateWorkspaceNameService(supabase, "ws-1", "Valid Name")).rejects.toThrow(
      "update error"
    );
  });
});

describe("getWorkspaceMembersService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns workspace members", async () => {
    const members = [{ id: "m-1", user_id: "u-1", role: "admin" }];
    mockGetMembers.mockResolvedValueOnce(members as ReturnType<typeof getWorkspaceMembers> extends Promise<infer T> ? T : never);
    const result = await getWorkspaceMembersService(supabase, "ws-1");
    expect(result).toEqual(members);
  });

  it("returns empty array when no members", async () => {
    mockGetMembers.mockResolvedValueOnce([]);
    const result = await getWorkspaceMembersService(supabase, "ws-1");
    expect(result).toEqual([]);
  });
});

describe("updateMemberRoleService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("calls updateMemberRole with correct args", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "membership-1",
      user_id: "user-1",
      role: "member",
      workspace_id: "ws-1",
    });
    mockUpdateRole.mockResolvedValueOnce(undefined);
    await updateMemberRoleService(supabase, "ws-1", "membership-1", "admin");
    expect(mockUpdateRole).toHaveBeenCalledWith(supabase, "membership-1", "admin");
  });

  it("throws when membership belongs to another workspace", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "membership-1",
      user_id: "user-1",
      role: "member",
      workspace_id: "ws-2",
    });

    await expect(
      updateMemberRoleService(supabase, "ws-1", "membership-1", "admin")
    ).rejects.toThrow("Membership not found");

    expect(mockUpdateRole).not.toHaveBeenCalled();
  });

  it("throws when membership not found", async () => {
    mockGetMembership.mockResolvedValueOnce(null);

    await expect(
      updateMemberRoleService(supabase, "ws-1", "membership-1", "admin")
    ).rejects.toThrow("Membership not found");

    expect(mockUpdateRole).not.toHaveBeenCalled();
  });
});

describe("removeMemberService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("allows owner to remove another member", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "m-1",
      user_id: "target-user",
      role: "member",
      workspace_id: "ws-1",
    });
    mockRemoveMember.mockResolvedValueOnce(undefined);
    mockRequirePermission.mockReturnValueOnce(undefined);

    await removeMemberService(supabase, {
      membershipId: "m-1",
      currentUserId: "current-user",
      currentUserRole: "owner",
      workspaceId: "ws-1",
    });

    expect(mockRemoveMember).toHaveBeenCalledWith(supabase, "m-1");
  });

  it("allows a member to remove themselves (non-owner)", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "m-1",
      user_id: "current-user",
      role: "member",
      workspace_id: "ws-1",
    });
    mockRemoveMember.mockResolvedValueOnce(undefined);

    await removeMemberService(supabase, {
      membershipId: "m-1",
      currentUserId: "current-user",
      currentUserRole: "member",
      workspaceId: "ws-1",
    });

    expect(mockRemoveMember).toHaveBeenCalledWith(supabase, "m-1");
    expect(mockRequirePermission).not.toHaveBeenCalled();
  });

  it("throws when owner tries to leave workspace", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "m-1",
      user_id: "owner-user",
      role: "owner",
      workspace_id: "ws-1",
    });

    await expect(
      removeMemberService(supabase, {
        membershipId: "m-1",
        currentUserId: "owner-user",
        currentUserRole: "owner",
        workspaceId: "ws-1",
      })
    ).rejects.toThrow("Owner cannot leave workspace");

    expect(mockRemoveMember).not.toHaveBeenCalled();
  });

  it("throws when membership not found", async () => {
    mockGetMembership.mockResolvedValueOnce(null);

    await expect(
      removeMemberService(supabase, {
        membershipId: "m-1",
        currentUserId: "current-user",
        currentUserRole: "owner",
        workspaceId: "ws-1",
      })
    ).rejects.toThrow("Membership not found");
  });

  it("enforces permission check when removing other users", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "m-1",
      user_id: "target-user",
      role: "member",
      workspace_id: "ws-1",
    });
    mockRequirePermission.mockImplementationOnce(() => {
      throw new Error("Forbidden");
    });

    await expect(
      removeMemberService(supabase, {
        membershipId: "m-1",
        currentUserId: "current-user",
        currentUserRole: "member",
        workspaceId: "ws-1",
      })
    ).rejects.toThrow("Forbidden");

    expect(mockRemoveMember).not.toHaveBeenCalled();
  });

  it("throws when membership belongs to another workspace", async () => {
    mockGetMembership.mockResolvedValueOnce({
      id: "m-1",
      user_id: "target-user",
      role: "member",
      workspace_id: "ws-2",
    });

    await expect(
      removeMemberService(supabase, {
        membershipId: "m-1",
        currentUserId: "current-user",
        currentUserRole: "owner",
        workspaceId: "ws-1",
      })
    ).rejects.toThrow("Membership not found");

    expect(mockRemoveMember).not.toHaveBeenCalled();
    expect(mockRequirePermission).not.toHaveBeenCalled();
  });
});
