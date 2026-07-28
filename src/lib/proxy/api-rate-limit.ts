import {
  API_RATE_LIMIT_ROUTES,
  RATE_LIMIT_PRESETS,
  type RateLimitPreset,
} from "@lib/security/rate-limit/presets";
import { getClientIp } from "@lib/server/client-ip";
import { NextRequest, NextResponse } from "next/server";

type RateLimitEntry = { count: number; resetAt: number };

const globalMap = new Map<string, RateLimitEntry>();
const routeMap = new Map<string, RateLimitEntry>();

function rateLimitKey(ip: string, pathname: string): string {
  return `${ip}:${pathname}`;
}

function buildRateLimitResponse(retryAfterSeconds: number): NextResponse {
  return NextResponse.json(
    { error: "Too Many Requests" },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "X-RateLimit-Limit": "exceeded",
      },
    }
  );
}

function checkPreset(
  map: Map<string, RateLimitEntry>,
  key: string,
  preset: RateLimitPreset
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = map.get(key);

  if (!entry || entry.resetAt < now) {
    map.set(key, { count: 1, resetAt: now + preset.windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= preset.maxRequests) {
    const retryAfterSeconds = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function enforceApiRateLimit(req: NextRequest): NextResponse | null {
  const pathname = req.nextUrl.pathname;
  const ip = getClientIp(req.headers);

  const globalResult = checkPreset(globalMap, ip, RATE_LIMIT_PRESETS.global);
  if (!globalResult.allowed) {
    return buildRateLimitResponse(globalResult.retryAfterSeconds);
  }

  const routePreset = API_RATE_LIMIT_ROUTES[pathname];
  if (!routePreset) {
    return null;
  }

  const routeResult = checkPreset(routeMap, rateLimitKey(ip, pathname), routePreset);
  if (!routeResult.allowed) {
    return buildRateLimitResponse(routeResult.retryAfterSeconds);
  }

  return null;
}
