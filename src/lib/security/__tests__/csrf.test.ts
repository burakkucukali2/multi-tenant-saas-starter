import { NextRequest } from "next/server";

import { enforceCsrf, validateCsrfOrigin } from "@lib/security/csrf";

function makeRequest(
  url: string,
  init?: { method?: string; headers?: Record<string, string> }
): NextRequest {
  return new NextRequest(url, {
    method: init?.method ?? "POST",
    headers: init?.headers,
  });
}

describe("validateCsrfOrigin", () => {
  const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = "https://app.example.com";
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
  });

  it("accepts matching Origin header", () => {
    const req = makeRequest("https://app.example.com/api/auth/forgot-password", {
      headers: { origin: "https://app.example.com" },
    });
    expect(validateCsrfOrigin(req)).toBe(true);
  });

  it("accepts matching Referer when Origin is absent", () => {
    const req = makeRequest("https://app.example.com/api/auth/forgot-password", {
      headers: { referer: "https://app.example.com/login" },
    });
    expect(validateCsrfOrigin(req)).toBe(true);
  });

  it("rejects foreign Origin", () => {
    const req = makeRequest("https://app.example.com/api/auth/forgot-password", {
      headers: { origin: "https://evil.example.com" },
    });
    expect(validateCsrfOrigin(req)).toBe(false);
  });
});

describe("enforceCsrf", () => {
  const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = "https://app.example.com";
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
  });

  it("skips GET requests", () => {
    const req = makeRequest("https://app.example.com/api/billing/subscription", {
      method: "GET",
    });
    expect(enforceCsrf(req)).toBeNull();
  });

  it("skips Stripe webhook", () => {
    const req = makeRequest("https://app.example.com/api/stripe/webhook", {
      headers: {},
    });
    expect(enforceCsrf(req)).toBeNull();
  });

  it("blocks POST without Origin or Referer", async () => {
    const req = makeRequest("https://app.example.com/api/auth/reset-password", {
      headers: {},
    });
    const response = enforceCsrf(req);
    expect(response?.status).toBe(403);
  });
});
