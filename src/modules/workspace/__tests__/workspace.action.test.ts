jest.mock("@lib/server/context", () => ({
  createRequestContext: jest.fn(),
}));

jest.mock("@modules/workspace/workspace.service", () => ({
  userHasWorkspace: jest.fn(),
}));

import { AppError } from "@lib/server/errors";
import { createRequestContext } from "@lib/server/context";
import { userHasWorkspace } from "@modules/workspace/workspace.service";

import { checkHasWorkspaceAction } from "../workspace.action";

const mockCreateRequestContext = createRequestContext as jest.MockedFunction<
  typeof createRequestContext
>;
const mockUserHasWorkspace = userHasWorkspace as jest.MockedFunction<typeof userHasWorkspace>;

describe("checkHasWorkspaceAction", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns hasWorkspace when session is valid", async () => {
    mockCreateRequestContext.mockResolvedValueOnce({
      supabase: {},
      user: { id: "user-1" },
      membership: null,
    } as never);
    mockUserHasWorkspace.mockResolvedValueOnce(true);

    const result = await checkHasWorkspaceAction();
    expect(result).toEqual({ ok: true, hasWorkspace: true });
  });

  it("returns sessionInvalid instead of throwing on 401", async () => {
    mockCreateRequestContext.mockRejectedValueOnce(new AppError("Unauthorized", 401));

    const result = await checkHasWorkspaceAction();
    expect(result).toEqual({ ok: false, sessionInvalid: true });
  });

  it("returns sessionInvalid for deleted accounts", async () => {
    mockCreateRequestContext.mockRejectedValueOnce(
      new AppError("Account deleted", 403, "ACCOUNT_DELETED")
    );

    const result = await checkHasWorkspaceAction();
    expect(result).toEqual({ ok: false, sessionInvalid: true });
  });

  it("rethrows unexpected errors", async () => {
    mockCreateRequestContext.mockRejectedValueOnce(new Error("unexpected"));

    await expect(checkHasWorkspaceAction()).rejects.toThrow("unexpected");
  });
});
