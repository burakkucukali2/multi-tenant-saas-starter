import { NextRequest } from "next/server";

import {
  DEFAULT_MAX_JSON_BYTES,
  enforceBodySizeLimit,
  enforceJsonContentType,
  parseJsonBody,
} from "@lib/security/request";

function makeRequest(
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string }
): NextRequest {
  return new NextRequest(url, {
    method: init?.method ?? "POST",
    headers: init?.headers,
    body: init?.body,
  });
}

describe("enforceJsonContentType", () => {
  it("requires application/json for POST", () => {
    const req = makeRequest("https://app.example.com/api/auth/reset-password", {
      headers: { "content-type": "text/plain" },
    });
    expect(enforceJsonContentType(req)?.status).toBe(415);
  });

  it("allows GET without content type", () => {
    const req = makeRequest("https://app.example.com/api/billing/subscription", {
      method: "GET",
    });
    expect(enforceJsonContentType(req)).toBeNull();
  });
});

describe("enforceBodySizeLimit", () => {
  it("rejects oversized Content-Length", () => {
    const req = makeRequest("https://app.example.com/api/auth/reset-password", {
      headers: {
        "content-type": "application/json",
        "content-length": String(DEFAULT_MAX_JSON_BYTES + 1),
      },
    });
    expect(enforceBodySizeLimit(req)?.status).toBe(413);
  });
});

describe("parseJsonBody", () => {
  it("parses valid JSON", async () => {
    const req = makeRequest("https://app.example.com/api/auth/reset-password", {
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: "abc", password: "long-enough-pass" }),
    });
    const result = await parseJsonBody<{ token: string }>(req);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.token).toBe("abc");
    }
  });

  it("rejects invalid JSON", async () => {
    const req = makeRequest("https://app.example.com/api/auth/reset-password", {
      headers: { "content-type": "application/json" },
      body: "{not-json",
    });
    const result = await parseJsonBody(req);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(400);
    }
  });
});
