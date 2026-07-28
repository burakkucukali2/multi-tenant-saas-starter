import {
  isPlatformInviteAcceptPath,
  resolvePostAuthDestination,
} from "@modules/auth/auth.post-auth.service";

jest.mock("@modules/admin/admin.repository", () => ({
  isPlatformAdmin: jest.fn(),
}));

jest.mock("@modules/auth/auth.service", () => ({
  profileNeedsPlatformOnboarding: jest.fn(),
}));

jest.mock("@modules/platform-admins/platform-admins.service", () => ({
  hasPendingPlatformAdminInviteByEmail: jest.fn(),
}));

jest.mock("@modules/workspace/workspace.repository", () => ({
  getUserWorkspaces: jest.fn(),
}));

jest.mock("@lib/super-admin/config", () => ({
  isSuperAdminDesignatedEmail: jest.fn(),
}));

jest.mock("@lib/super-admin/bound", () => ({
  isSuperAdminBoundUser: jest.fn(),
}));

import { isPlatformAdmin } from "@modules/admin/admin.repository";
import { profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { hasPendingPlatformAdminInviteByEmail } from "@modules/platform-admins/platform-admins.service";
import { isSuperAdminDesignatedEmail } from "@lib/super-admin/config";
import { getUserWorkspaces } from "@modules/workspace/workspace.repository";

const mockIsPlatformAdmin = isPlatformAdmin as jest.MockedFunction<typeof isPlatformAdmin>;
const mockProfileNeeds = profileNeedsPlatformOnboarding as jest.MockedFunction<
  typeof profileNeedsPlatformOnboarding
>;
const mockHasPending = hasPendingPlatformAdminInviteByEmail as jest.MockedFunction<
  typeof hasPendingPlatformAdminInviteByEmail
>;
const mockGetWorkspaces = getUserWorkspaces as jest.MockedFunction<typeof getUserWorkspaces>;
const mockDesignated = isSuperAdminDesignatedEmail as jest.MockedFunction<
  typeof isSuperAdminDesignatedEmail
>;
const supabase = {} as Parameters<typeof resolvePostAuthDestination>[0];

describe("isPlatformInviteAcceptPath", () => {
  it("returns true for platform invite accept URLs", () => {
    expect(isPlatformInviteAcceptPath("/invite/accept?token=abc&type=platform")).toBe(true);
  });

  it("returns false for workspace invite URLs", () => {
    expect(isPlatformInviteAcceptPath("/invite/accept?token=abc")).toBe(false);
  });
});

describe("resolvePostAuthDestination", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDesignated.mockReturnValue(false);
  });

  it("returns platform onboarding when admin profile is incomplete", async () => {
    mockIsPlatformAdmin.mockResolvedValueOnce(true);
    mockProfileNeeds.mockResolvedValueOnce(true);

    const result = await resolvePostAuthDestination(supabase, "user-1", "a@test.com", "en");

    expect(result).toBe("/platform-onboarding");
    expect(mockHasPending).not.toHaveBeenCalled();
  });

  it("returns admin when user is platform admin with profile", async () => {
    mockIsPlatformAdmin.mockResolvedValueOnce(true);
    mockProfileNeeds.mockResolvedValueOnce(false);

    const result = await resolvePostAuthDestination(supabase, "user-1", "a@test.com", "en");

    expect(result).toBe("/admin");
  });

  it("returns platform onboarding when pending platform invite exists", async () => {
    mockIsPlatformAdmin.mockResolvedValueOnce(false);
    mockHasPending.mockResolvedValueOnce(true);

    const result = await resolvePostAuthDestination(supabase, "user-1", "a@test.com", "en");

    expect(result).toBe("/platform-onboarding");
    expect(mockGetWorkspaces).not.toHaveBeenCalled();
  });

  it("returns platform onboarding for designated super admin email", async () => {
    mockIsPlatformAdmin.mockResolvedValueOnce(false);
    mockDesignated.mockReturnValueOnce(true);

    const result = await resolvePostAuthDestination(
      supabase,
      "user-1",
      "super@example.com",
      "en"
    );

    expect(result).toBe("/platform-onboarding");
    expect(mockGetWorkspaces).not.toHaveBeenCalled();
  });

  it("returns tenant onboarding when user has no workspaces", async () => {
    mockIsPlatformAdmin.mockResolvedValueOnce(false);
    mockHasPending.mockResolvedValueOnce(false);
    mockGetWorkspaces.mockResolvedValueOnce([]);

    const result = await resolvePostAuthDestination(supabase, "user-1", "a@test.com", "en");

    expect(result).toBe("/onboarding");
  });

  it("returns workspaces when user has memberships", async () => {
    mockIsPlatformAdmin.mockResolvedValueOnce(false);
    mockHasPending.mockResolvedValueOnce(false);
    mockGetWorkspaces.mockResolvedValueOnce([{ id: "ws-1" } as never]);

    const result = await resolvePostAuthDestination(supabase, "user-1", "a@test.com", "en");

    expect(result).toBe("/workspaces");
  });
});
