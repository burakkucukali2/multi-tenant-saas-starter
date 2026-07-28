import { parseLoginConfirmationNotice } from "@lib/auth/login-confirmation-params";

describe("parseLoginConfirmationNotice", () => {
  it("returns success for access_token with signup type in hash", () => {
    expect(
      parseLoginConfirmationNotice(
        "",
        "#access_token=abc&type=signup&refresh_token=xyz"
      )
    ).toEqual({ type: "success" });
  });

  it("returns success for token_hash with magiclink type in query", () => {
    expect(parseLoginConfirmationNotice("?token_hash=abc&type=magiclink", "")).toEqual({
      type: "success",
    });
  });

  it("returns error when error param is present", () => {
    expect(
      parseLoginConfirmationNotice("?error=access_denied&error_description=Link%20expired", "")
    ).toEqual({ type: "error" });
  });

  it("returns error when only error is present", () => {
    expect(parseLoginConfirmationNotice("?error=auth_failed", "")).toEqual({ type: "error" });
  });

  it("returns null when no confirmation params are present", () => {
    expect(parseLoginConfirmationNotice("", "")).toBeNull();
    expect(parseLoginConfirmationNotice("?next=/workspaces", "")).toBeNull();
  });

  it("prefers error over success tokens", () => {
    expect(
      parseLoginConfirmationNotice("?error=auth_failed&access_token=abc&type=signup", "")
    ).toEqual({ type: "error" });
  });
});
