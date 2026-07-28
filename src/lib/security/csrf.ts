import { NextRequest, NextResponse } from "next/server";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const CSRF_EXEMPT_PATHS = new Set([
  "/api/stripe/webhook",
  "/api/auth/callback",
]);

function getAllowedOrigins(): string[] {
  const origins = new Set<string>();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (appUrl) {
    try {
      origins.add(new URL(appUrl).origin);
    } catch {
      //
    }
  }

  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
  }

  const extra = process.env.ALLOWED_ORIGINS;
  if (extra) {
    for (const origin of extra.split(",")) {
      const trimmed = origin.trim();
      if (trimmed) origins.add(trimmed);
    }
  }

  return [...origins];
}

function originFromReferer(referer: string): string | null {
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

export function isCsrfExemptPath(pathname: string): boolean {
  return CSRF_EXEMPT_PATHS.has(pathname);
}

export function validateCsrfOrigin(req: NextRequest): boolean {
  const allowedOrigins = getAllowedOrigins();
  if (allowedOrigins.length === 0) {
    return process.env.NODE_ENV !== "production";
  }

  const origin = req.headers.get("origin");
  if (origin) {
    return allowedOrigins.includes(origin);
  }

  const referer = req.headers.get("referer");
  if (referer) {
    const refererOrigin = originFromReferer(referer);
    return refererOrigin !== null && allowedOrigins.includes(refererOrigin);
  }

  return false;
}

export function enforceCsrf(req: NextRequest): NextResponse | null {
  if (!MUTATING_METHODS.has(req.method)) {
    return null;
  }

  if (isCsrfExemptPath(req.nextUrl.pathname)) {
    return null;
  }

  if (validateCsrfOrigin(req)) {
    return null;
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
