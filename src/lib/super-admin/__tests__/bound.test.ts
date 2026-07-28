jest.mock("@lib/super-admin/config", () => ({
  isSuperAdminDesignatedEmail: jest.fn(),
}));

jest.mock("@modules/admin/admin.repository", () => ({
  getPlatformAdminRole: jest.fn(),
}));

import { isSuperAdminDesignatedEmail } from "@lib/super-admin/config";
import { isSuperAdminBoundUser, isSuperAdminUser } from "@lib/super-admin/bound";
import { getPlatformAdminRole } from "@modules/admin/admin.repository";

const mockDesignated = isSuperAdminDesignatedEmail as jest.MockedFunction<
  typeof isSuperAdminDesignatedEmail
>;
const mockGetRole = getPlatformAdminRole as jest.MockedFunction<typeof getPlatformAdminRole>;

const supabase = {} as Parameters<typeof isSuperAdminBoundUser>[0];

describe("isSuperAdminBoundUser", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns true for super_admin role", async () => {
    mockGetRole.mockResolvedValue("super_admin");

    await expect(isSuperAdminBoundUser(supabase, "user-1", "a@test.com")).resolves.toBe(true);
    expect(mockDesignated).not.toHaveBeenCalled();
  });

  it("returns true for designated email before bootstrap", async () => {
    mockGetRole.mockResolvedValue(null);
    mockDesignated.mockReturnValue(true);

    await expect(isSuperAdminBoundUser(supabase, "user-1", "admin@example.com")).resolves.toBe(
      true
    );
  });

  it("returns false for regular tenant user", async () => {
    mockGetRole.mockResolvedValue(null);
    mockDesignated.mockReturnValue(false);

    await expect(isSuperAdminBoundUser(supabase, "user-1", "tenant@example.com")).resolves.toBe(
      false
    );
  });
});

describe("isSuperAdminUser", () => {
  it("returns true only for super_admin role", async () => {
    mockGetRole.mockResolvedValueOnce("super_admin");
    await expect(isSuperAdminUser(supabase, "user-1")).resolves.toBe(true);

    mockGetRole.mockResolvedValueOnce("platform_admin");
    await expect(isSuperAdminUser(supabase, "user-1")).resolves.toBe(false);
  });
});
