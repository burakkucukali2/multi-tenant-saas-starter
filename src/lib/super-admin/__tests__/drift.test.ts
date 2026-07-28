jest.mock("@lib/super-admin/config", () => ({
  getSuperAdminEmail: jest.fn(),
}));

jest.mock("@lib/super-admin/bootstrap.repository", () => ({
  getSuperAdminUserId: jest.fn(),
}));

jest.mock("@services/index", () => ({
  createServiceRoleDatabaseClient: jest.fn(),
}));

import { getSuperAdminEmail } from "@lib/super-admin/config";
import { getSuperAdminUserId } from "@lib/super-admin/bootstrap.repository";
import { warnSuperAdminConfigDrift } from "@lib/super-admin/drift";
import { createServiceRoleDatabaseClient } from "@services/index";

const mockGetEmail = getSuperAdminEmail as jest.MockedFunction<typeof getSuperAdminEmail>;
const mockGetUserId = getSuperAdminUserId as jest.MockedFunction<typeof getSuperAdminUserId>;
const mockCreateClient = createServiceRoleDatabaseClient as jest.MockedFunction<
  typeof createServiceRoleDatabaseClient
>;

describe("warnSuperAdminConfigDrift", () => {
  const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    warnSpy.mockRestore();
  });

  it("does nothing when SUPER_ADMIN_EMAIL is unset", async () => {
    mockGetEmail.mockReturnValue(null);

    await warnSuperAdminConfigDrift();

    expect(mockCreateClient).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("warns when profile email differs from env", async () => {
    mockGetEmail.mockReturnValue("env@example.com");
    mockGetUserId.mockResolvedValue("user-1");
    mockCreateClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: { email: "other@example.com" }, error: null }),
          }),
        }),
      }),
    } as never);

    await warnSuperAdminConfigDrift();

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("SUPER_ADMIN_EMAIL_MISMATCH")
    );
  });

  it("does not warn when emails match", async () => {
    mockGetEmail.mockReturnValue("admin@example.com");
    mockGetUserId.mockResolvedValue("user-1");
    mockCreateClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: { email: "Admin@Example.com" }, error: null }),
          }),
        }),
      }),
    } as never);

    await warnSuperAdminConfigDrift();

    expect(warnSpy).not.toHaveBeenCalled();
  });
});
