---
name: testing-decisions
description: Determine which tests to write and which commands to run for a change in this Next.js SaaS codebase — risk-based validation across unit, integration, and Playwright E2E tiers. Use before marking work complete or when unsure which test layer applies.
---

# testing-decisions

Three tiers exist. Do not duplicate coverage across tiers without reason.

| Tier | Path | Command |
|------|------|---------|
| Unit | `src/**/__tests__/` | `npm run test` (or targeted path) |
| Integration | `integration/` | `npm run test:integration` |
| E2E | `e2e/` | `npm run test:e2e:pr` or `npm run test:e2e` |

Full reference: `references/test-decision-matrix.md`.

## Level 0 — No validation

**Examples:** comments, markdown, docs, copy-only i18n, styling-only Tailwind.

**Run:** nothing.

## Level 1 — Light validation

**Examples:** isolated components, small utilities, local UI with no auth/billing/tenant impact.

**Run:** affected unit tests only, e.g. `npm run test -- --testPathPatterns="<pattern>"`.

**Write:** unit test if utility logic is new or changed.

## Level 2 — Standard validation

**Examples:** new feature module behavior, service logic, Zod schema, hook wiring.

**Run:**
- relevant unit tests (module `__tests__/`)
- `code-reviewer` skill

**Write:** `*.service.test.ts` for new/changed service functions (mock repos).

## Level 3 — High-risk validation

**Examples:** auth, permissions, RBAC, workspace logic, multi-tenant access, billing, Stripe webhooks, database RLS/RPC, redirects, CSRF, proxy/security.

**Run:**
- relevant unit tests
- `npm run test:integration` (when Supabase env available)
- `npm run test:e2e:pr` (requires running app at `REGRESSION_BASE_URL`)

**Write as needed:**
- unit: service/guard/lib tests
- integration: `integration/rls/`, `integration/rpc/`, or `integration/webhooks/`
- E2E: `e2e/security/`, `e2e/api/`, or `e2e/journeys/` with appropriate tags

**E2E conventions:**
- Import from `e2e/fixtures/index.ts`
- Personas from `scripts/validation-personas.constants.ts`
- Tags: `@security`, `@api`, `@smoke`, `@journey`, `@stripe`
- Do not duplicate login helpers — use `e2e/support/auth.ts` and `storageState`

## Level 4 — Full validation

**Only when:** user explicitly requests production readiness, full validation, release prep, or major refactor.

**Run:**
```bash
npm run test
npm run test:integration
npm run test:e2e
```

## Domain → layer quick map

| Domain | Unit | Integration | E2E |
|--------|------|-------------|-----|
| Service business rules | yes | no | no |
| RLS / RPC correctness | mock only | yes | no |
| RBAC permission matrix | yes | no | no |
| Tenant URL isolation | no | optional | yes (`@security`) |
| Auth redirect / CSRF | lib tests | no | yes (`@security`, `@api`) |
| Stripe webhook state machine | yes | idempotency | `@stripe` smoke only |
| User journeys (invite, login) | no | no | yes (`@journey`) |
| Billing API authz | service | no | yes (`@api`) |

## Developer intent override

If the user explicitly says skip tests, quick change, or no validation — comply. Briefly state which level would have applied and what was skipped.

## Preserve existing infrastructure

Do not create:
- alternate persona seed scripts (extend `scripts/seed-validation-personas.ts`)
- parallel Playwright fixtures (extend `e2e/fixtures/index.ts`)
- duplicate Supabase test clients (use `integration/setup/db-client.ts`, `e2e/support/admin-client.ts`)
