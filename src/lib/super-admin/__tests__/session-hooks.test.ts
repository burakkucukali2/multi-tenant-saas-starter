jest.mock("@modules/auth/auth.service", () => ({
  ensureAuthProfileService: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("@lib/super-admin/bootstrap.service", () => ({
  tryBootstrapSuperAdminService: jest.fn().mockResolvedValue("skipped"),
}));

jest.mock("@lib/super-admin/drift", () => ({
  warnSuperAdminConfigDrift: jest.fn().mockResolvedValue(undefined),
}));

import { tryBootstrapSuperAdminService } from "@lib/super-admin/bootstrap.service";
import { warnSuperAdminConfigDrift } from "@lib/super-admin/drift";
import { establishAuthenticatedSession } from "@lib/super-admin/session-hooks";
import { ensureAuthProfileService } from "@modules/auth/auth.service";

const mockEnsureProfile = ensureAuthProfileService as jest.MockedFunction<
  typeof ensureAuthProfileService
>;
const mockBootstrap = tryBootstrapSuperAdminService as jest.MockedFunction<
  typeof tryBootstrapSuperAdminService
>;
const mockDrift = warnSuperAdminConfigDrift as jest.MockedFunction<
  typeof warnSuperAdminConfigDrift
>;

const db = {} as Parameters<typeof establishAuthenticatedSession>[0];

describe("establishAuthenticatedSession", () => {
  beforeEach(() => jest.clearAllMocks());

  it("runs profile ensure, bootstrap, and drift warning in order", async () => {
    const order: string[] = [];
    mockEnsureProfile.mockImplementation(async () => {
      order.push("profile");
    });
    mockBootstrap.mockImplementation(async () => {
      order.push("bootstrap");
      return "skipped";
    });
    mockDrift.mockImplementation(async () => {
      order.push("drift");
    });

    await establishAuthenticatedSession(db, "user-1", "admin@example.com");

    expect(order).toEqual(["profile", "bootstrap", "drift"]);
    expect(mockEnsureProfile).toHaveBeenCalledWith(db, "user-1", "admin@example.com");
    expect(mockBootstrap).toHaveBeenCalledWith("user-1", "admin@example.com");
    expect(mockDrift).toHaveBeenCalled();
  });
});
