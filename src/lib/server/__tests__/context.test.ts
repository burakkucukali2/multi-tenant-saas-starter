jest.mock("react", () => ({
  cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
}));

jest.mock("@services/server", () => ({
  createServerServices: jest.fn(),
}));

jest.mock("@lib/server/guard", () => ({
  requireUser: jest.fn(),
  requireActiveProfile: jest.fn(),
}));

jest.mock("@modules/workspace/workspace.repository", () => ({
  getWorkspaceBySlug: jest.fn(),
}));

import { getWorkspaceBySlug } from "@modules/workspace/workspace.repository";
import { requireActiveProfile, requireUser } from "@lib/server/guard";
import { AppError } from "@lib/server/errors";
import { createServerServices } from "@services/server";

import { createRequestContext } from "../context";

const mockCreateServerServices = createServerServices as jest.MockedFunction<
  typeof createServerServices
>;
const mockRequireUser = requireUser as jest.MockedFunction<typeof requireUser>;
const mockRequireActiveProfile = requireActiveProfile as jest.MockedFunction<
  typeof requireActiveProfile
>;
const mockGetWorkspaceBySlug = getWorkspaceBySlug as jest.MockedFunction<
  typeof getWorkspaceBySlug
>;

describe("createRequestContext", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateServerServices.mockResolvedValue({
      db: {},
      auth: {},
    } as Awaited<ReturnType<typeof createServerServices>>);
    mockRequireUser.mockResolvedValue({ id: "user-1", email: "owner@e2e.local" });
    mockRequireActiveProfile.mockResolvedValue(undefined);
  });

  it("throws AppError 403 when workspace membership is missing", async () => {
    mockGetWorkspaceBySlug.mockResolvedValue(null);

    await expect(createRequestContext("foreign-workspace")).rejects.toMatchObject({
      message: "Forbidden",
      status: 403,
    });
  });

  it("returns membership context when workspace slug is valid", async () => {
    mockGetWorkspaceBySlug.mockResolvedValue({
      workspace: { id: "ws-1", slug: "validation-ws-a", name: "WS A" },
      role: "owner",
    });

    const ctx = await createRequestContext("validation-ws-a");

    expect(ctx.membership?.workspace.slug).toBe("validation-ws-a");
    expect(ctx.membership?.role).toBe("owner");
  });

  it("throws AppError not generic Error for missing membership", async () => {
    mockGetWorkspaceBySlug.mockResolvedValue(null);

    await expect(createRequestContext("foreign-workspace")).rejects.toBeInstanceOf(AppError);
  });
});
