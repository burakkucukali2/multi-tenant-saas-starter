import { isSafeRedirectPath } from "@lib/security/redirect";

describe("isSafeRedirectPath", () => {
  it("accepts relative app paths", () => {
    expect(isSafeRedirectPath("/workspaces")).toBe(true);
    expect(isSafeRedirectPath("/invite/accept?token=abc")).toBe(true);
  });

  it("rejects protocol-relative and absolute URLs", () => {
    expect(isSafeRedirectPath("//evil.com")).toBe(false);
    expect(isSafeRedirectPath("https://evil.com")).toBe(false);
  });

  it("rejects javascript and backslash paths", () => {
    expect(isSafeRedirectPath("/path\\evil")).toBe(false);
    expect(isSafeRedirectPath("javascript:alert(1)")).toBe(false);
  });
});
