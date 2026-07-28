---
name: code-reviewer
description: Review code for compliance with project standards defined in CLAUDE.md. Use when reviewing any modified file before marking a feature complete, during PR review, or when asked to check code quality. Enforces only rules defined in CLAUDE.md — never invents new rules or applies generic best practices beyond what is specified.
---

# code-reviewer

Review the specified files against project standards.
Enforce ONLY what is defined in CLAUDE.md. Nothing more.

## How to run

Read CLAUDE.md first. Then run this checklist against every modified file.

## Checklist

### Architecture
- [ ] All imports use path aliases — no `../../` outside same folder
- [ ] Layer order correct: action → service → repository
- [ ] No provider SDK or `@services/supabase/*` imports outside `src/services/`
- [ ] No direct `db.from()` / auth calls in components, layouts, or server actions
- [ ] Server actions used instead of API routes where applicable
- [ ] `createRequestContext()` is first statement in every server action
- [ ] `requirePermission()` called before service in actions that need RBAC

### Components
- [ ] No component file exceeds 120 lines
- [ ] `"use client"` only present when hooks/events/browser APIs are used
- [ ] No data fetching via `useEffect`
- [ ] Auth-dependent UI gated on `loading` state
- [ ] Navigation imports from `@/i18n/navigation` not `next/navigation`
- [ ] Toast imports from `@lib/toast` not `sonner`

### Localization
- [ ] Zero hardcoded user-visible strings
- [ ] All new i18n keys added to every locale file: `messages/en.json`, `messages/tr.json`, `messages/ru.json`, `messages/de.json`

### Code Quality
- [ ] No code comments added
- [ ] No deprecated APIs used
- [ ] All component filenames are kebab-case
- [ ] No inline styles or hardcoded color values
- [ ] No relative imports outside the same folder

### Email
- [ ] All email sending uses Resend — no `supabase.auth` email methods

### Multi-tenant
- [ ] Workspace-scoped routes use `createRequestContext(slug)` where membership is required
- [ ] No IDOR: resource access binds to authenticated user + workspace membership
- [ ] No cross-tenant data exposure in queries without workspace filter

### Security & runtime
- [ ] No root `middleware.ts` introduced; edge logic stays in `src/proxy.ts`
- [ ] Redirect changes preserve open-redirect blocking
- [ ] CSRF-exempt API routes are not added without justification

### Stripe (if billing touched)
- [ ] Webhook idempotency via `stripe_events` preserved
- [ ] Billing mutations enforce owner permission at service layer
- [ ] No parallel webhook dispatch pipelines introduced

### Testing
- [ ] Validation level from `testing-decisions` skill is appropriate for the change
- [ ] New/changed service logic has unit tests in `__tests__/`
- [ ] High-risk domains have proportional integration/E2E coverage when required
- [ ] E2E uses `e2e/fixtures/index.ts` and existing personas — no duplicate test infra
- [ ] Chosen validation commands pass (not necessarily full suite unless Level 4)
- [ ] No previously passing tests are broken

## Output format

List only failures. For each:
- File path and line number
- Rule violated (reference CLAUDE.md section number)
- Exact fix required

Do not list passed checks.
Do not suggest anything not in CLAUDE.md.
