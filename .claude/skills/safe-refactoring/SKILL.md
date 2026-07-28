---
name: safe-refactoring
description: Safe refactoring in this Next.js SaaS codebase — preserve contracts, tests, and architecture while making minimal focused changes. Use before renames, extractions, module moves, or any refactor that touches multiple files.
---

# safe-refactoring

Refactoring changes structure, not behavior. Read `CLAUDE.md` §16 before starting.

## Preconditions

1. Identify public contracts that must not break:
   - Server action exports and return shapes
   - Hook return shapes (`{ loading, error }`, not raw mutation objects)
   - Service function signatures used by actions or other services
   - RPC names and repository query contracts
   - E2E persona constants and seed script outputs
2. Determine validation level via `testing-decisions` skill — refactors touching auth, billing, or tenant logic are Level 3+.

## Rules

- **Minimal diff** — change only what the refactor requires.
- **Preserve tests** — update mocks/assertions when signatures change; do not delete coverage without equivalent replacement.
- **No drive-by changes** — unrelated formatting, renames, or "improvements" stay out of scope.
- **Extend, don't fork** — prefer moving code within the same module over creating duplicate modules.
- **Keep layer boundaries** — repositories stay query-only; services keep business logic; actions keep auth/RBAC entry.

## Workflow

1. List files to touch and contracts at risk.
2. Make incremental commits-sized steps (even if user does not commit).
3. Run unit tests for affected modules after each logical step.
4. If integration or E2E covers the domain, run proportional commands from `testing-decisions`.
5. Run `code-reviewer` on all modified files.

## Forbidden during refactor

- Creating `middleware.ts` or alternate edge pipelines
- Bypassing `createRequestContext()` or `requirePermission()`
- Weakening Stripe webhook idempotency or billing ownership checks
- Removing RLS policies without equivalent replacement
- Introducing new test folders or persona systems parallel to `e2e/` and `scripts/validation-personas.constants.ts`

## When to stop and ask

Only when a required value is unknowable from the codebase (per CLAUDE.md §0). Otherwise proceed with the smallest safe change.
