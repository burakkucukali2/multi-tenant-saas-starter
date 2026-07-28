## 0. Global Rules

⚠️ Always proceed with implementation. Never ask questions unless a required value is unknowable from the codebase.

⚠️ Before marking any feature complete, run the code reviewer: read `.claude/skills/code-reviewer/SKILL.md` and apply it to all modified files.

⚠️ Before any database, API, or backend task, read the relevant schema module(s) in `supabase/migrations/schema/` — tables, functions, rls_policies, indexes, triggers, or seeds — for the domain you are changing.

⚠️ Before scaffolding any new feature module, read `.claude/skills/new-module/SKILL.md`.

⚠️ Before creating any UI component, read `.claude/skills/new-component/SKILL.md`.

⚠️ Before writing any database migration, read `.claude/skills/db-migration/SKILL.md`.

⚠️ Before adding a new language/locale, read `.claude/skills/new-locale/SKILL.md`.

⚠️ Before integrating or switching backend providers, read `.claude/skills/service-provider/SKILL.md`.

⚠️ Before starting any feature, refactor, or test work, read `.claude/skills/feature-development/SKILL.md`, `.claude/skills/testing-decisions/SKILL.md`, and `.claude/skills/safe-refactoring/SKILL.md` as applicable.

⚠️ **Next.js 16 edge logic:** Do not create or use root `middleware.ts`. All request interception — auth, i18n, security headers, rate limiting, CSRF — lives in `src/proxy.ts`. Add helpers under `@lib/proxy/` or `@lib/security/` and wire them from `proxy`, not from a new `middleware.ts` file. Inspect `src/proxy.ts` before introducing any request-pipeline change. Never create competing edge pipelines.

---

## 1. Tech Stack

| Layer         | Technology                                             |
| ------------- | ------------------------------------------------------ |
| Framework     | Next.js 16 (App Router, `src/app/`)                    |
| Language      | TypeScript 5 strict mode                               |
| Runtime       | React 19                                               |
| Database      | Supabase (PostgreSQL + RLS + RPCs)                     |
| Auth          | Supabase Auth via `@supabase/ssr`                      |
| Data Fetching | TanStack React Query v5                                |
| Forms         | react-hook-form v7 + Zod v4 + `@hookform/resolvers`    |
| Styling       | Tailwind CSS 4 (PostCSS-based, `@tailwindcss/postcss`) |
| Animations    | `tw-animate-css` + Framer Motion                       |
| Theming       | next-themes                                            |
| UI Primitives | `radix-ui` (monorepo) + shadcn-style components        |
| Variants      | class-variance-authority (CVA)                         |
| Class Merging | `cn()` — clsx + tailwind-merge (`src/lib/utils.ts`)    |
| Icons         | Lucide React                                           |
| Toasts        | Sonner via `toast` wrapper (`src/lib/toast.ts`)        |
| Email         | Resend                                                 |
| Payments      | Stripe                                                 |
| Analytics     | Client-side no-op hooks (`@lib/analytics`)             |
| i18n          | next-intl v4 (locales: `en`, `tr`, `ru`, `de`)         |
| Testing       | Jest 30 (unit) · `integration/` (real Supabase) · Playwright E2E (`e2e/`) |

**Path aliases:** `@lib/*` → `src/lib/*` · `@modules/*` → `src/modules/*` · `@services/*` → `src/services/*` · `@components/*` → `src/components/*` · `@/*` → project root

**Import order** is auto-sorted by `@trivago/prettier-plugin-sort-imports`:

1. `react` 2. third-party 3. `@lib/*` 4. `@modules/*` 5. `@services/*` 6. `@components/*` 7. local relative

---

## 2. Core Principles

- Every server component, server action, and API route MUST authenticate via `createRequestContext()`.
- RBAC is ALWAYS enforced on the server. Client-side permission checks are UI-only.
- Never access Supabase directly from components, layouts, or server actions — use the service layer.
- Business logic lives in services only. Repositories are query-only.
- Auth state is managed only by `AuthProvider`. Components use `useAuth()`.
- Email sending MUST use Resend. Never use Supabase's built-in email methods.

### Architecture preservation

- Extend existing modules under `src/modules/[name]/` — do not introduce parallel architectures or competing abstractions.
- Preserve the Actions → Service → Repository call order and existing folder contracts (see §4).
- Preserve existing test locations: unit in `__tests__/`, integration in `integration/`, E2E in `e2e/`.
- Reuse existing E2E personas (`scripts/validation-personas.constants.ts`), seed script, fixtures (`e2e/fixtures/`), and `storageState` — do not create competing test systems.
- Prefer extending an existing module over scaffolding a duplicate domain module.

---

## 3. Layer Call Order

```
Server Action / API Route
  → createRequestContext()
  → requirePermission()  [if needed — from src/lib/server/guard.ts]
  → Service function
    → Repository function (Supabase queries only)
```

❌ Actions never call repositories directly.
❌ Components never call repositories or services.
❌ Services never call `createRequestContext()` or `requirePermission()`.
❌ Prefer server actions over API routes. Only create an API route when the caller cannot use a server action (e.g. webhooks, OAuth callbacks, Stripe callbacks).

---

## 4. Module Structure

⚠️ Full layer contracts, file templates, and anti-patterns checklist: `.claude/skills/new-module/SKILL.md`.

Each module under `src/modules/[name]/` has:

```
[name].repository.ts   — Database queries only (via IDatabaseClient)
[name].service.ts      — Business logic; receives db/supabase as param
[name].actions.ts      — "use server"; always starts with createRequestContext()
types.ts               — Module-scoped types
schema/                — Zod schemas (one per operation)
hooks/                 — React Query hooks ("use client")
server/                — SSR data loaders (3+ parallel fetches)
__tests__/             — Jest unit tests (service layer only)
```

---

## 5. Data & Service Layer

Application code imports only `@services/index`, `@services/server`, `@services/browser`, or `@services/interfaces/*`. Provider SDKs (`@supabase/*`, etc.) live only under `src/services/`. See `.claude/skills/service-provider/SKILL.md`.

**Factories — never instantiate provider clients inline:**

| Context | Import | Use |
| -------- | ------ | --- |
| Server actions / RSC | `@services/server` | `createServerServices()` → `{ db, auth }` |
| Server DB only | `@services/server` | `createServerDatabaseClient()` |
| Route handlers / OAuth | `@services/index` | `createRouteHandlerServices(req, res)` |
| Middleware session | `@services/index` | `createMiddlewareServices(request)` via `@lib/proxy/update-session` (invoked from `src/proxy.ts`, not `middleware.ts`) |
| Service role (webhooks, admin) | `@services/index` | `createServiceRoleDatabaseClient()`, `createServiceRoleAuthAdminService()` |
| Browser auth / storage | `@services/browser` | `browserAuthService`, `browserStorageService` |

Repositories and services take `IDatabaseClient` as the first parameter (often named `supabase` for historical reasons). Type: `import type { IDatabaseClient } from "@services/interfaces/database"`.

**Provider selection:** `SERVICE_PROVIDER` env (default `supabase`). Supported ids: `supabase`, `firebase`, `pocketbase`, `appwrite` — only `supabase` is implemented.

**Migrations:** ⚠️ Full conventions, RPC patterns, RLS rules: `.claude/skills/db-migration/SKILL.md`.

**Zod schemas:** Reuse shared primitives from `src/lib/schemas/common.ts` (`emailSchema`, `slugSchema`, `uuidSchema`, `nonOwnerRoleSchema`, etc.). Always export both schema and `z.infer<>` type.

---

## 6. Auth

**`createRequestContext()`** is in `src/lib/server/context.ts`. It:

1. Calls `createServerServices()` → `{ db, auth }`
2. Calls `requireUser(auth)` — throws 401 if unauthenticated
3. Calls `requireActiveProfile(db, user.id)` — throws 403 if banned or soft-deleted
4. If slug provided: validates workspace membership, throws if not a member

```typescript
const { db, supabase, user } = await createRequestContext(); // no workspace — supabase is alias for db
const { db, supabase, user, membership } = await createRequestContext(slug);
// membership = { workspace, role, capabilities }
```

**Auth types:** `AuthUser` from `@services/interfaces/types` in server/guard code. **`AppUser`** (UI shape) is at `src/modules/auth/types/app-user.ts` — used by `AuthProvider` / `useAuth()`. Never use the raw Supabase `User` type outside `src/services/`.

**`useAuth()`** (`@modules/auth/hooks/use-auth.ts`) returns `{ user, loading, isAuthenticated }`. Gate auth-dependent UI on `loading`.

The `(protected)/layout.tsx` enforces auth + profile. Do not duplicate these guards.

---

## 7. RBAC

**Server (authoritative):** `requirePermission(role, permission)` from `src/lib/server/guard.ts` — throws `AppError("Forbidden", 403)`.

**Client (UI-only):** `hasPermission(role, permission)` / `hasAnyPermission(role, permissions[])` / `canEditMemberRole(callerRole, targetRole, targetIsOwner)` from `src/lib/rbac/index.ts`.

**Types:** `Role` = `"owner" | "admin" | "member"`. `NonOwnerRole` excludes owner. Import from `src/lib/rbac/types.ts`.

| Permission               | owner | admin | member |
| ------------------------ | ----- | ----- | ------ |
| `workspace:delete`       | ✅    | ❌    | ❌     |
| `workspace:update`       | ✅    | ✅    | ❌     |
| `workspace:manageBilling`| ✅    | ❌    | ❌     |
| `member:invite`          | ✅    | ✅    | ❌     |
| `member:remove`          | ✅    | ✅    | ❌     |
| `member:updateRole`      | ✅    | ✅    | ❌     |
| `archived:delete`        | ✅    | ❌    | ❌     |

❌ DO NOT hardcode role string comparisons. ❌ DO NOT rely on client-side checks for authorization.

---

## 8. Error Handling

**`AppError`** from `src/lib/server/errors` (guards, actions, layouts) — HTTP-mapped errors with optional `code`:

```typescript
throw new AppError("Forbidden", 403);
throw new AppError("Account deleted", 403, "ACCOUNT_DELETED");
```

Some billing/enterprise modules still import `@lib/app-error` (no `code` field). Prefer `@lib/server/errors` for new code.

**Services** throw plain `Error` for business logic failures. Throw `AppError` when HTTP status matters (403, 404, 409). For domain-specific branches, throw structured objects with a `code` string.

**API routes** distinguish `AppError` from generic errors in try-catch, returning `{ error: err.message }` with the correct status.

**Client components** extract error messages as strings: `err instanceof Error ? err.message : "Something went wrong."`.

---

## 9. Frontend Patterns

⚠️ Component patterns, CVA/Tailwind conventions, hook templates, form patterns: `.claude/skills/new-component/SKILL.md`.

Key rules:

- Default to server components. `"use client"` only for hooks, events, or browser APIs.
- Navigation: always `@/i18n/navigation`, never `next/navigation` directly.
- Toasts: always `@lib/toast` wrapper, never `sonner` directly.
- i18n: `useTranslations()` client-side, `getTranslations()` server-side. New routes go in `i18n/routing.ts`.
- Admin routes: `src/app/[locale]/(admin)/admin/`. Admin status gated via `is_platform_admin` on `profiles`.
- Every user-visible string MUST go through next-intl. No hardcoded strings anywhere — button labels, toast messages, error messages, placeholders, aria-labels, alt text.

---

## 10. Testing

⚠️ Determine validation level first: `.claude/skills/testing-decisions/SKILL.md`.
⚠️ Unit test patterns: `.claude/skills/new-module/SKILL.md` (Step 6) and `references/testing_patterns.md`.

### Three tiers (do not mix responsibilities)

| Tier | Location | Tool | Real dependencies |
|------|----------|------|-------------------|
| Unit | `src/**/__tests__/` | Jest | Mocked repos only — never a real DB |
| Integration | `integration/` | Jest (`jest.integration.config.ts`) | Real Supabase when env vars are set; skips otherwise |
| E2E | `e2e/` | Playwright | Running app + seeded personas |

### Unit test rules

- Tests live in `src/modules/[name]/__tests__/[name].service.test.ts` (or colocated `__tests__/` for lib/components).
- Mock all repository dependencies with `jest.mock()` (placed before imports).
- Use `const supabase = {} as Parameters<typeof someService>[0]` — never pass a real client in unit tests.
- Use `jest.MockedFunction<typeof fn>` for typed mock variables.
- `beforeEach(() => jest.clearAllMocks())` in every `describe` block.
- Cover: happy path, validation errors, not-found, permission denial, rollback scenarios.

### Integration test rules

- Use for RLS, RPC contracts, webhook idempotency — not user journeys.
- Reuse `integration/setup/` clients; never duplicate Supabase wiring in specs.
- Run with `npm run test:integration` (requires `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).

### E2E test rules

- Import `test`/`expect` from `e2e/fixtures/index.ts` — not `@playwright/test` directly.
- Use validation personas from `scripts/validation-personas.constants.ts`; seed via `npm run seed:validation-personas` (also run in Playwright `global-setup`).
- Tag specs: `@smoke`, `@security`, `@api`, `@journey`, `@stripe` per `.claude/skills/testing-decisions/SKILL.md`.
- PR gate: `npm run test:e2e:pr` (`@smoke|@security|@api`). Full suite: `npm run test:e2e`.

### Validation levels (risk-based)

| Level | When | Run |
|-------|------|-----|
| 0 | Docs, copy, styling-only | None |
| 1 | Isolated component/utility | Affected unit tests only |
| 2 | New feature, service logic | Relevant unit tests + code-reviewer |
| 3 | Auth, RBAC, tenant, billing, Stripe, RLS, redirects | Relevant unit + integration + `test:e2e:pr` |
| 4 | Production readiness, release, major refactor | `npm run test` + `test:integration` + `test:e2e` |

Do not run Level 4 unless the user explicitly requests full validation or release preparation.

### Developer intent overrides validation

If the user explicitly requests skip tests, quick change, or no validation — respect the request. Briefly note which validations were skipped.

### Completion

A task is complete only when: (1) validation level is determined, (2) missing tests are added when required by that level, (3) chosen validation commands pass, (4) code-reviewer passes on modified files, (5) architectural conventions remain intact. Code changes alone are not completion.

---

## 11. Code Conventions

- Files: `kebab-case`. Module layers: `[name].[layer].ts`. Components: PascalCase export, kebab-case filename.
- TypeScript strict mode: no `any`, no unchecked nulls. Use `z.infer<typeof Schema>` for input types.
- Prettier: `semi: true`, `singleQuote: false`, `trailingComma: "es5"`, `printWidth: 100`.
- Imports MUST use path aliases (`@lib/*`, `@modules/*`, `@services/*`, `@components/*`, `@/*`). Relative imports (`../../`) are forbidden except within the same folder.
- Component files MUST NOT exceed 120 lines. If exceeded, split into sub-components or folder structure.
- Do NOT add comments to code. Exception: migration SQL files.
- Do NOT use deprecated APIs. Check `package.json` for installed version before using any third-party method.

---

## 12. Anti-Patterns (FORBIDDEN)

❌ Calling `browserAuthService.getUser()` or `onAuthStateChange` inside components (use `AuthProvider` / `useAuth()`)
❌ Calling provider SDKs or `@services/supabase/*` outside `src/services/`
❌ Instantiating database/auth clients outside the service layer factories
❌ Putting business logic in repositories
❌ Calling repositories directly from server actions
❌ Managing auth state locally in any component
❌ Using Supabase `User` type outside auth internals — use `AppUser`
❌ Rendering auth-dependent UI before `loading` resolves
❌ Hardcoded role string comparisons instead of RBAC API
❌ Client-side RBAC as authorization (UI-only, never authoritative)
❌ Modifying existing migration files
❌ Ad-hoc SQL anywhere in the codebase
❌ Adding `"use client"` to components that only receive props and render markup
❌ Fetching data inside client components via `useEffect`
❌ Importing from `next/navigation` directly — use `@/i18n/navigation`
❌ Calling `sonner` directly — use `@lib/toast` wrapper
❌ Inline styles or hardcoded color values
❌ Skipping `createRequestContext()` in server actions or API routes
❌ Returning raw mutation objects from hooks — return named `{ loading, error }` shapes
❌ Relative imports (`../../`) outside the same folder
❌ Component files over 120 lines
❌ Adding code comments
❌ Hardcoded user-visible strings in any form
❌ Using Supabase email sending — use Resend
❌ Creating API routes for logic that can be a server action
❌ Using deprecated methods from any installed package
❌ Creating or using root `middleware.ts` — use `src/proxy.ts` for all edge/request interception in Next.js 16
❌ Shipping a feature without tests at the required validation level
❌ Introducing parallel module architectures, test folders, or edge pipelines
❌ Trusting workspace-scoped IDs without `createRequestContext(slug)` or equivalent membership proof
❌ Weakening Stripe webhook idempotency, event ordering, or billing ownership checks
❌ Creating competing Playwright fixtures, persona seeds, or integration clients

---

## 13. Multi-Tenant Rules

- All tenant data is workspace-scoped. Routes use `/workspaces/[slug]/…`; server paths resolve membership via `createRequestContext(slug)`.
- Never trust a workspace ID or slug from the client without server-side membership validation.
- Defense in depth: service-layer permission checks (`requirePermission`) AND PostgreSQL RLS must complement each other — do not weaken either when adding features.
- Cross-tenant reads/writes are forbidden. E2E tenant-isolation specs in `e2e/security/` are the authoritative UI proof; integration RLS specs in `integration/rls/` cover DB policy.
- Persona-owned mutation in E2E: `ownerA` mutates `validation-ws-a` only; `ownerB` mutates `validation-ws-b` only.
- Extending tenant behavior: add service validation first, then RLS/RPC if schema changes — read `db-migration` skill RLS patterns.

---

## 14. Security Rules

- Preserve server-authoritative RBAC (`requirePermission`, `createRequestContext`, `createAdminContext`). Client checks are UI-only.
- Avoid IDOR: every resource access must bind to authenticated user + workspace membership (or platform admin context).
- Preserve redirect safety: use `@lib/security/redirect` patterns; open redirects must remain blocked (see `e2e/security/auth-redirects.security.spec.ts`).
- Preserve CSRF: mutating `/api/*` routes stay behind origin checks in `src/proxy.ts`; do not add exempt routes without explicit justification.
- Edge changes go through `src/proxy.ts` and `@lib/proxy/` — never root `middleware.ts`.
- See `docs/SECURITY.md` for operational security controls.

---

## 15. Stripe Rules

- Webhook handling lives in `src/modules/billing/webhook/` and `POST /api/stripe/webhook`.
- Preserve idempotency: `tryAcquireStripeEvent` / `releaseStripeEvent` in `stripe-webhook.helpers.ts` — do not bypass `stripe_events` deduplication.
- Preserve event ordering and subscription sync state machines — extend existing handler services; do not fork parallel webhook pipelines.
- Billing mutations require workspace owner permission (`workspace:manageBilling`) at the service layer.
- Stripe signature verification stays in `parseStripeEvent` — never process unsigned webhook payloads.
- `@stripe` E2E tests are serial (`workers: 1`); integration webhook idempotency tests live in `integration/webhooks/`.

---

## 16. Refactoring Rules

⚠️ Read `.claude/skills/safe-refactoring/SKILL.md` before non-trivial refactors.

- Extend existing modules; avoid unnecessary rewrites or competing abstractions.
- Preserve public contracts: server action signatures, hook return shapes `{ loading, error }`, RPC names, and exported types.
- Preserve existing tests — update assertions when behavior is intentionally changed; never delete coverage without replacement.
- Prefer small, reviewable diffs. Do not increase complexity without clear value.
- Do not refactor unrelated code in the same change as a feature fix.

---

## 17. Next.js 16 Runtime Rules

- **Forbidden:** root `middleware.ts`, legacy Next.js middleware examples, competing request pipelines.
- **Required:** inspect `src/proxy.ts` before any edge/auth/i18n/security change.
- Session refresh: `@lib/proxy/update-session` invoked from `src/proxy.ts`.
- New edge concerns: add helpers under `@lib/proxy/` or `@lib/security/`, wire from `proxy` only.
- App Router conventions: server components default; `"use client"` only when needed; server actions over API routes unless webhook/OAuth/callback constraint applies.
- i18n: `localePrefix: "as-needed"` in `i18n/routing.ts` — match existing E2E path patterns (`e2e/support/routes.ts`).
- Before adopting generic Next.js patterns from external docs, verify how this repository already implements the same concern.

---

## 18. AI Completion Policy

1. Read applicable skills (`feature-development`, `testing-decisions`, domain skills) before implementation.
2. Determine validation level (§10) proportional to risk — not every change needs the full suite.
3. Implement within existing architecture — no parallel systems.
4. Add missing tests when the validation level requires them.
5. Run chosen validation commands; fix failures before marking complete.
6. Run `code-reviewer` on all modified files.
7. If user overrides validation, comply and note what was skipped.

Production-ready means: architectural rules preserved, required tests exist, validation level satisfied, existing guarantees not weakened.
