import { isInvalidRefreshTokenError } from "@lib/auth/invalid-session";

describe("isInvalidRefreshTokenError", () => {
  it("returns true for refresh_token_not_found code", () => {
    expect(isInvalidRefreshTokenError({ code: "refresh_token_not_found" })).toBe(true);
  });

  it("returns true for invalid refresh token message", () => {
    expect(
      isInvalidRefreshTokenError({ message: "Invalid Refresh Token: Refresh Token Not Found" })
    ).toBe(true);
  });

  it("returns false for unrelated errors", () => {
    expect(isInvalidRefreshTokenError({ code: "invalid_credentials" })).toBe(false);
    expect(isInvalidRefreshTokenError(null)).toBe(false);
  });
});
