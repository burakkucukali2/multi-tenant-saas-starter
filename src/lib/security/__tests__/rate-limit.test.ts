import { NextRequest } from "next/server";

import { enforceApiRateLimit } from "@lib/proxy/api-rate-limit";

function makeRequest(url: string, ip = "203.0.113.10"): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      origin: "http://localhost:3000",
      "content-type": "application/json",
      "x-forwarded-for": ip,
    },
  });
}

describe("enforceApiRateLimit", () => {
  it("allows requests under the global limit", () => {
    const req = makeRequest("http://localhost:3000/api/auth/forgot-password", "203.0.113.11");
    expect(enforceApiRateLimit(req)).toBeNull();
  });

  it("blocks sensitive routes after repeated requests", () => {
    const ip = "203.0.113.99";
    let blocked: ReturnType<typeof enforceApiRateLimit> = null;

    for (let i = 0; i < 12; i += 1) {
      blocked = enforceApiRateLimit(
        makeRequest("http://localhost:3000/api/auth/forgot-password", ip)
      );
    }

    expect(blocked?.status).toBe(429);
  });
});
