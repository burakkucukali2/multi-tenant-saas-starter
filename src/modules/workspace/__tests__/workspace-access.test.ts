import { hasWorkspaceAccess } from "@modules/workspace/workspace-access";

describe("hasWorkspaceAccess", () => {
  const adminOrOwner = ["admin", "owner"] as const;

  it("allows owner and admin", () => {
    expect(hasWorkspaceAccess("owner", [...adminOrOwner])).toBe(true);
    expect(hasWorkspaceAccess("admin", [...adminOrOwner])).toBe(true);
  });

  it("denies member", () => {
    expect(hasWorkspaceAccess("member", [...adminOrOwner])).toBe(false);
  });
});
