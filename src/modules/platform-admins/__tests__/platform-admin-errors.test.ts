import {
  extractPlatformAdminErrorRaw,
  getPlatformAdminErrorMessage,
  normalizePlatformAdminErrorCode,
  throwPlatformAdminServiceError,
} from "@modules/platform-admins/platform-admin-errors";

describe("platform-admin-errors", () => {
  it("extractPlatformAdminErrorRaw reads plain objects with message", () => {
    expect(extractPlatformAdminErrorRaw({ message: "USER_ALREADY_EXISTS" })).toBe(
      "USER_ALREADY_EXISTS"
    );
  });

  it("normalizePlatformAdminErrorCode matches known codes", () => {
    expect(normalizePlatformAdminErrorCode("RPC failed: USER_ALREADY_EXISTS")).toBe(
      "USER_ALREADY_EXISTS"
    );
  });

  it("getPlatformAdminErrorMessage returns fallback for unknown errors", () => {
    const t = jest.fn((key: string) => key);
    const result = getPlatformAdminErrorMessage(t, { foo: "bar" }, "Fallback");
    expect(result).toBe("Fallback");
    expect(t).not.toHaveBeenCalled();
  });

  it("getPlatformAdminErrorMessage never returns null when translator returns null", () => {
    const t = jest.fn(() => null as unknown as string);
    expect(getPlatformAdminErrorMessage(t, new Error("USER_ALREADY_EXISTS"), "Fallback")).toBe(
      "Fallback"
    );
  });

  it("throwPlatformAdminServiceError maps postgrest-style objects", () => {
    expect(() =>
      throwPlatformAdminServiceError(
        { message: "ADMIN_NOT_FOUND", code: "P0001" },
        "ADMIN_REMOVE_FAILED"
      )
    ).toThrow("ADMIN_NOT_FOUND");
  });

  it("getPlatformAdminErrorMessage translates known codes", () => {
    const t = jest.fn((key: string) =>
      key === "USER_ALREADY_EXISTS" ? "User already exists." : key
    );
    expect(getPlatformAdminErrorMessage(t, new Error("USER_ALREADY_EXISTS"), "Fallback")).toBe(
      "User already exists."
    );
  });
});
