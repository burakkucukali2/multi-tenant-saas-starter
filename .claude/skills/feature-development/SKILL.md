---
name: feature-development
description: Guide AI-assisted feature work in this Next.js SaaS codebase — analyze modules, determine tests, implement within existing architecture, validate proportionally, and complete only when guarantees are preserved. Use before any non-trivial feature, enhancement, or cross-module change.
---

# feature-development

Read `CLAUDE.md` first. This skill governs workflow; domain skills govern implementation details.

## Before implementation

1. **Analyze affected modules** — list `src/modules/`, routes, schema, and E2E/integration surfaces touched.
2. **Read domain skills** — `new-module`, `new-component`, `db-migration`, `new-locale`, or `service-provider` as applicable.
3. **Determine validation level** — read `.claude/skills/testing-decisions/SKILL.md`; assign Level 0–4.
4. **Check runtime conventions** — if touching auth, i18n, CSRF, or headers: read `src/proxy.ts` first. Never add `middleware.ts`.

## Implementation rules

- Extend existing modules under `src/modules/[name]/` — do not create parallel architectures.
- Preserve Actions → Service → Repository order (see `new-module` skill).
- Workspace-scoped features: always thread `slug` through `createRequestContext(slug)` and `requirePermission`.
- Billing features: preserve owner-only checks and webhook idempotency (see CLAUDE.md §15).
- i18n: every user-visible string through next-intl; all four locale files.
- E2E selectors: add `data-testid` via `e2e/support/selectors.ts` policy when adding critical UI controls.

## After implementation

1. Add tests required by the validation level (unit / integration / E2E).
2. Run proportional validation commands (not necessarily full suite).
3. Read `.claude/skills/code-reviewer/SKILL.md` and apply to all modified files.
4. Stop only when validation level is satisfied and reviewer passes.

## Do not

- Introduce competing test systems, persona seeds, or proxy pipelines.
- Skip `createRequestContext()` in server actions or API routes.
- Weaken RLS, RBAC, tenant isolation, or Stripe protections.
- Mark complete after code edits alone.

## Reference

| Concern | Skill / doc |
|---------|-------------|
| New backend module | `new-module` |
| New UI | `new-component` |
| DB / RLS | `db-migration` |
| Test level | `testing-decisions` |
| Refactor | `safe-refactoring` |
| Pre-complete review | `code-reviewer` |
