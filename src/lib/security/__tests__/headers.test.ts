import { applySecurityHeaders, SECURITY_HEADERS } from "@lib/security/headers";

describe("SECURITY_HEADERS", () => {
  it("includes baseline hardening headers", () => {
    expect(SECURITY_HEADERS["X-Content-Type-Options"]).toBe("nosniff");
    expect(SECURITY_HEADERS["X-Frame-Options"]).toBe("DENY");
    expect(SECURITY_HEADERS["Content-Security-Policy"]).toContain("default-src 'self'");
  });
});

describe("applySecurityHeaders", () => {
  it("sets missing headers without overwriting existing values", () => {
    const headers = new Headers({ "X-Frame-Options": "SAMEORIGIN" });
    applySecurityHeaders(headers);
    expect(headers.get("X-Frame-Options")).toBe("SAMEORIGIN");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
  });
});
