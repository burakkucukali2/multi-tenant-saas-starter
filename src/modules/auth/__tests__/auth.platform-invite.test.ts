import {
  resolveAuthenticatedPlatformInviteDestination,
  resolvePlatformInvitePostAuthRedirect,
} from "@modules/auth/auth.platform-invite.service";

jest.mock("@modules/platform-admins/platform-admins.service", () => ({
  hasPendingPlatformAdminInviteByEmail: jest.fn(),
}));

jest.mock("@modules/admin/admin.repository", () => ({
  isPlatformAdmin: jest.fn().mockResolvedValue(false),
}));

jest.mock("@lib/super-admin/session-hooks", () => ({
  establishAuthenticatedSession: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("@modules/auth/auth.service", () => ({
  profileNeedsPlatformOnboarding: jest.fn().mockResolvedValue(false),
}));

import { hasPendingPlatformAdminInviteByEmail } from "@modules/platform-admins/platform-admins.service";

const mockHasPending = hasPendingPlatformAdminInviteByEmail as jest.MockedFunction<
  typeof hasPendingPlatformAdminInviteByEmail
>;

const supabase = {} as Parameters<typeof resolvePlatformInvitePostAuthRedirect>[0];

describe("resolvePlatformInvitePostAuthRedirect", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns onboarding path when invite pending", async () => {
    mockHasPending.mockResolvedValueOnce(true);

    const result = await resolvePlatformInvitePostAuthRedirect(
      supabase,
      { id: "user-1", email: "admin@test.com" },
      "en"
    );

    expect(result).toBe("/platform-onboarding");
  });

  it("returns null when no pending platform invite", async () => {
    mockHasPending.mockResolvedValueOnce(false);

    const result = await resolvePlatformInvitePostAuthRedirect(
      supabase,
      { id: "user-1", email: "admin@test.com" },
      "en"
    );

    expect(result).toBeNull();
  });
});

describe("resolveAuthenticatedPlatformInviteDestination", () => {
  beforeEach(() => jest.clearAllMocks());

  it("redirects to onboarding when session matches pending invite", async () => {
    mockHasPending.mockResolvedValueOnce(true);

    const result = await resolveAuthenticatedPlatformInviteDestination(
      supabase,
      { id: "user-1", email: "admin@test.com" },
      "admin@test.com",
      "en"
    );

    expect(result).toEqual({ kind: "redirect", path: "/platform-onboarding" as const });
  });

  it("returns wrong_account when emails differ", async () => {
    const result = await resolveAuthenticatedPlatformInviteDestination(
      supabase,
      { id: "user-1", email: "other@test.com" },
      "admin@test.com",
      "en"
    );

    expect(result).toEqual({ kind: "wrong_account", userEmail: "other@test.com" });
  });
});
