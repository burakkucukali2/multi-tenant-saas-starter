import { resolveWorkspaceCapabilities } from "@lib/rbac/capabilities";

describe("resolveWorkspaceCapabilities", () => {
  it("grants owners every workspace capability", () => {
    const capabilities = resolveWorkspaceCapabilities("owner");

    expect(capabilities).toEqual({
      inviteMembers: true,
      removeMembers: true,
      updateMemberRoles: true,
      deleteArchived: true,
      updateWorkspace: true,
      deleteWorkspace: true,
      manageBilling: true,
    });
  });

  it("grants admins member and workspace update capabilities only", () => {
    const capabilities = resolveWorkspaceCapabilities("admin");

    expect(capabilities).toEqual({
      inviteMembers: true,
      removeMembers: true,
      updateMemberRoles: true,
      deleteArchived: false,
      updateWorkspace: true,
      deleteWorkspace: false,
      manageBilling: false,
    });
  });

  it("grants members no workspace capabilities", () => {
    const capabilities = resolveWorkspaceCapabilities("member");

    expect(capabilities).toEqual({
      inviteMembers: false,
      removeMembers: false,
      updateMemberRoles: false,
      deleteArchived: false,
      updateWorkspace: false,
      deleteWorkspace: false,
      manageBilling: false,
    });
  });
});
