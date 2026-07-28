# Security

This document describes the security controls implemented in the application, what each protection does, and how to operate them in production.

## Overview

Security is enforced at multiple layers:

1. **Edge proxy** (`src/proxy.ts`) — rate limiting, CSRF checks, request size limits, response headers. **Do not use root `middleware.ts`** — all edge interception runs through `proxy` in Next.js 16.
2. **Next.js config** (`next.config.ts`) — global security headers and Server Action origin allowlist
3. **Supabase auth cookies** — hardened cookie defaults across server, proxy session handling, and route handlers
4. **API route handlers** — Zod validation, bounded JSON parsing, domain-specific rate limits
5. **Database** — Supabase RLS (Row Level Security) for authorization at the data layer

## Security headers

**Location:** `config/security-headers.ts` (re-exported from `src/lib/security/headers.ts`), applied via `next.config.ts` and `src/proxy.ts`

| Header | Purpose |
|--------|---------|
| `Strict-Transport-Security` | Forces HTTPS in production; prevents SSL stripping |
| `X-Content-Type-Options: nosniff` | Stops browsers from MIME-sniffing responses |
| `X-Frame-Options: DENY` | Prevents clickjacking by blocking iframe embedding |
| `Referrer-Policy` | Limits referrer leakage on cross-origin navigation |
| `Permissions-Policy` | Disables unused browser features (camera, mic, geolocation) |
| `Cross-Origin-Opener-Policy` | Isolates browsing context from cross-origin documents |
| `Cross-Origin-Resource-Policy` | Restricts cross-origin resource loading |
| `Content-Security-Policy` | Restricts script, style, connect, and frame sources to trusted origins (self, Stripe, Supabase) |

**OWASP coverage:** A05 (Security Misconfiguration), partially A03 (Injection via CSP).

## CSRF protection

**Location:** `src/lib/security/csrf.ts`, enforced in `src/proxy.ts` for all mutating API requests

- Validates `Origin` or `Referer` against `NEXT_PUBLIC_APP_URL` and optional `ALLOWED_ORIGINS`
- Applies to `POST`, `PUT`, `PATCH`, `DELETE` on `/api/*`
- **Exempt routes:** `/api/stripe/webhook` (server-to-server), `/api/auth/callback` (OAuth redirect)
- **Server Actions:** Next.js validates origins via `serverActions.allowedOrigins` in `next.config.ts`

**Purpose:** Prevents cross-site request forgery where a malicious site triggers authenticated actions in the user's browser.

**OWASP coverage:** A01 (Broken Access Control — CSRF variant).

## Rate limiting

**Location:** `src/lib/proxy/api-rate-limit.ts` (presets in `src/lib/security/rate-limit/presets.ts`), enforced in `src/proxy.ts`

| Tier | Limit | Scope |
|------|-------|-------|
| Global | 120 req/min | All `/api/*` by client IP |
| Auth | 20 req/min | Auth and 2FA verification routes |
| Sensitive | 10 req/min | Password reset endpoints |
| OTP send | 3 req/min | `/api/2fa/send-otp` (IP + per-user in route handler) |

Additional service-layer limits exist for password reset (email + IP windows in `password-reset.service.ts`).

Responses return `429 Too Many Requests` with a `Retry-After` header.

**Purpose:** Slows credential stuffing, OTP abuse, and brute-force attacks.

**OWASP coverage:** A07 (Identification and Authentication Failures).

### Production note

In-memory rate limits reset on deploy and do not share state across instances. For multi-instance production, replace the in-memory store with a shared backend (Redis, Upstash, Cloudflare Rate Limiting).

## DDoS mitigation strategy

The application uses a layered approach:

| Layer | Control |
|-------|---------|
| CDN / hosting (recommended) | Enable platform DDoS protection (Vercel, Cloudflare, AWS Shield) |
| Edge proxy | Global IP rate limiting on all API traffic |
| Request bounds | 64 KB max JSON body (`src/lib/security/request.ts`) |
| Auth endpoints | Stricter per-route rate limits |
| Static assets | Excluded from session/auth proxy logic |

**Operational recommendations:**

1. Place the app behind a CDN with automatic DDoS scrubbing
2. Configure WAF rules for known attack patterns
3. Monitor 429/403 spikes and set alerts
4. Use a distributed rate-limit store at scale
5. Keep `NEXT_PUBLIC_APP_URL` accurate so CSRF checks remain effective

## Secure cookies

**Location:** `src/lib/security/cookies.ts`, applied in Supabase SSR clients

| Option | Value | Purpose |
|--------|-------|---------|
| `httpOnly` | `true` | Prevents JavaScript access to session tokens (XSS mitigation) |
| `secure` | `true` in production | Cookies only sent over HTTPS |
| `sameSite` | `lax` | Reduces CSRF risk while allowing OAuth redirects |
| `path` | `/` | Scoped to the application root |

Applied in:

- `src/services/supabase/server.ts`
- `src/services/supabase/route-handler.ts`
- `src/services/supabase/factory-server.ts` (proxy session via `createMiddlewareServices`)

**OWASP coverage:** A02 (Cryptographic Failures — transport security), A03 (XSS session theft).

## Input validation and request hardening

**Location:** `src/lib/security/request.ts`, Zod schemas in module `schema/` folders

| Control | Purpose |
|---------|---------|
| JSON content-type enforcement | Rejects non-JSON POST bodies on API routes |
| Body size limit (64 KB) | Prevents large payload DoS |
| `parseJsonBody()` | Safe JSON parsing with size checks |
| Zod schemas | Type-safe validation on all API inputs |
| UUID validation | Query params (e.g. `workspaceId`) validated before DB access |
| Open redirect protection | `isSafeRedirectPath()` blocks external redirects in OAuth callback |

**OWASP coverage:** A03 (Injection), A04 (Insecure Design), A10 (SSRF via redirect — mitigated).

## OWASP Top 10 mapping

| Risk | Mitigation in this codebase |
|------|----------------------------|
| A01 Broken Access Control | Server-side RBAC (`requirePermission`), RLS, CSRF origin checks, auth proxy |
| A02 Cryptographic Failures | HTTPS/HSTS, secure cookies, bcrypt password hashing |
| A03 Injection | Zod validation, parameterized Supabase queries, CSP |
| A04 Insecure Design | Rate limits on sensitive flows, password history, 2FA |
| A05 Security Misconfiguration | Security headers, secure cookie defaults, env-based origins |
| A06 Vulnerable Components | Depend on npm audit / Dependabot in CI |
| A07 Auth Failures | Rate limits, OTP attempt limits, account lockout via OTP service |
| A08 Software/Data Integrity | Stripe webhook signature verification |
| A09 Logging Failures | Server-side error logging on API routes (extend with structured logging in prod) |
| A10 SSRF | No user-controlled outbound URLs in server logic; redirect path validation |

## Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `NEXT_PUBLIC_APP_URL` | Production | Canonical app origin for CSRF and redirects |
| `ALLOWED_ORIGINS` | Optional | Comma-separated extra origins (preview deploys, staging) |

## Testing

Security helpers are covered in `src/lib/security/__tests__/`. Redirect and CSRF behavior is also validated by Playwright specs in `e2e/security/`.

| Layer | Command |
|-------|---------|
| Unit | `npm run test -- src/lib/security` |
| E2E PR gate | `npm run test:e2e:pr` |

See `.claude/skills/testing-decisions/SKILL.md` for risk-based validation levels.

## Extending security

When adding a new API route:

1. Add a rate-limit preset in `src/lib/security/rate-limit/presets.ts` if the route is sensitive
2. Use `parseJsonBody()` instead of raw `req.json()`
3. Validate input with a Zod schema from the module's `schema/` folder
4. Add the route to CSRF exempt list only if it is a verified server-to-server webhook
5. Ensure the handler uses `createRequestContext()` for authenticated operations
