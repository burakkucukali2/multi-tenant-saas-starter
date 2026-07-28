# Test Decision Matrix

Risk-based validation for AI-assisted development. See `CLAUDE.md` §10 and `.claude/skills/testing-decisions/SKILL.md`.

## Commands

| Script | Scope |
|--------|-------|
| `npm run test` | All Jest unit tests |
| `npm run test:integration` | `integration/**/*.test.ts` (skips without Supabase env) |
| `npm run test:e2e:pr` | Playwright `@smoke`, `@security`, `@api` |
| `npm run test:e2e` | Full Playwright (16 tests across projects) |
| `npm run test:e2e:journeys` | `@journey` only |
| `npm run test:e2e:stripe` | `@stripe` serial |
| `npm run seed:validation-personas` | E2E/integration persona seed |

## Level matrix

| Level | Trigger signals | Write tests | Run commands |
|-------|-----------------|-------------|--------------|
| 0 | docs, copy, css-only | — | — |
| 1 | single component, pure util | unit if logic | targeted `jest` |
| 2 | feature, service, schema | unit service tests | module unit + code-reviewer |
| 3 | auth, rbac, tenant, billing, stripe, rls, proxy | unit + maybe integration/E2E | unit + integration + `test:e2e:pr` |
| 4 | user asks full validation / release | all applicable | `test` + `test:integration` + `test:e2e` |

## File placement

| Test type | Pattern | Example |
|-----------|---------|---------|
| Unit service | `src/modules/{m}/__tests__/{m}.service.test.ts` | `workspace.service.test.ts` |
| Unit lib | `src/lib/**/__tests__/*.test.ts` | `csrf.test.ts` |
| Integration RLS | `integration/rls/*.rls.test.ts` | `workspace-tenant.rls.test.ts` |
| Integration RPC | `integration/rpc/*.rpc.test.ts` | `invite-lifecycle.rpc.test.ts` |
| Integration webhook | `integration/webhooks/*.webhook.test.ts` | `stripe-subscription-sync.webhook.test.ts` |
| E2E security | `e2e/security/*.security.spec.ts` | `tenant-isolation.security.spec.ts` |
| E2E API | `e2e/api/*.api.spec.ts` | `billing-subscription.api.spec.ts` |
| E2E journey | `e2e/journeys/*.journey.spec.ts` | `invite-accept.journey.spec.ts` |
| E2E smoke | `e2e/smoke/*.smoke.spec.ts` | `critical-path.smoke.spec.ts` |

## E2E prerequisites (local)

1. App running at `REGRESSION_BASE_URL` (default `http://localhost:3000`)
2. `.env.local` with Supabase keys
3. `global-setup` runs seed automatically; or run `npm run seed:validation-personas` manually

CI runs `webServer` (build + start) automatically when `CI=true`.

## Anti-patterns

- Real DB in Jest unit tests
- User journeys in `integration/`
- Service logic only in Playwright
- New persona emails outside `@e2e.local` without updating constants + seed
- Inline Supabase clients in spec files
