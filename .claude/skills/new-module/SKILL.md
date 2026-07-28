---
name: new-module
description: Scaffold a new full-stack feature module in this Next.js SaaS codebase — creates all four architecture layers (repository, service, actions, client), types.ts, Zod schema, react-query hooks, and Jest tests following the project's strict conventions. Use when adding any new backend-driven feature.
---

# new-module

You are scaffolding a new feature module for this production Next.js 16 SaaS application.
This skill overrides all generic instincts. Read every rule before writing a single line.

## Step 1 — Determine Module Name and Location

All modules live at: `src/modules/{name}/`

Use kebab-case for the directory. Use the module name as the prefix for all layer files.

## Step 2 — Run the Scaffolding Script

```bash
python .claude/skills/new-module/scripts/scaffold_module.py <module-name>
```

This creates all files with correct names and pre-filled boilerplate. Fill each file following the contracts below.

## Step 3 — Required File Checklist

Every module MUST have exactly these files:

```
src/modules/{name}/
  types.ts
  {name}.repository.ts
  {name}.service.ts
  {name}.actions.ts
  schema/{name}.schema.ts          (if the module has any form inputs or mutations)
  hooks/use{Name}.ts               (one hook per major data shape)
  __tests__/{name}.service.test.ts
```

Optional (only for browser-side OAuth or browser API flows):
```
  {name}.client.ts
```

Only create `server/get{Name}Data.ts` when a page needs 3+ parallel SSR fetches.

## Step 4 — Layer Contracts

Read `references/module_file_contracts.md` for annotated real-world examples.

### types.ts
- Defines all TypeScript types for this module only.
- Never imports from another module's files.
- May import `Role` from `@lib/rbac/types` if needed.

### {name}.repository.ts
```typescript
import type { IDatabaseClient } from "@services/interfaces/database";

// ✅ ONLY database query functions. No business logic.
export async function getThingById(
  supabase: IDatabaseClient,
  id: string
): Promise<Thing | null> {
  const { data, error } = await supabase.from("things").select("*").eq("id", id).maybeSingle();
  if (error) throw error;   // ALWAYS check and throw error
  return data as Thing | null;
}
```

Rules:
- Every function takes `supabase: IDatabaseClient` as first param (name may be `db` — same type)
- Always `const { data, error } = ...` then `if (error) throw error`
- Use `.maybeSingle()` for nullable single-row queries — return `null`, never a wrapped error
- NEVER contain business logic, domain validation, or `throw new Error("...")`

### {name}.service.ts
```typescript
import type { IDatabaseClient } from "@services/interfaces/database";
import { getThingById, createThing } from "./{name}.repository";

// ✅ Business logic. Receives supabase/db as param. Calls repository.
export async function createThingService(
  supabase: IDatabaseClient,
  input: { name: string }
) {
  const trimmed = input.name.trim();
  if (!trimmed) throw new Error("Name cannot be empty");  // plain Error, human-readable
  return createThing(supabase, trimmed);
}
```

Rules:
- Every function takes `supabase: IDatabaseClient` as first param
- Calls repository functions — NEVER calls `db`/`supabase` directly (no `.from()` in services)
- Throws plain `Error("human-readable message")` for business rule violations
- Wraps RPC errors: catch → extract message → call `mapXxxError()` → re-throw
- NEVER calls `createRequestContext()` or `requirePermission()`

### {name}.actions.ts
```typescript
"use server";

import { requirePermission } from "@lib/rbac";
import type { Role } from "@lib/rbac/types";
import { createRequestContext } from "@lib/server/context";
import { createThingService } from "./{name}.service";

// ✅ Always createRequestContext() first. requirePermission() before service call.
export async function createThingAction(slug: string, name: string) {
  const { supabase, membership } = await createRequestContext(slug);
  requirePermission(membership.role as Role, "workspace:update");
  return createThingService(supabase, { name });
}

// ✅ User-scoped (no workspace):
export async function getUserThingsAction() {
  const { supabase, user } = await createRequestContext();
  return getUserThingsService(supabase, user.id);
}
```

Rules:
- MUST start with `"use server"`
- MUST call `createRequestContext()` as the FIRST statement — no exceptions
- Call `requirePermission(membership.role as Role, "permission:name")` BEFORE service call
- Call the service — NEVER call the repository directly
- Return only plain serialisable data (no class instances, no `Promise<void>` unless truly void)

### schema/{name}.schema.ts
```typescript
import { z } from "zod";

export const createThingSchema = z.object({
  name: z.string().min(1).max(100),
});

export type CreateThingInput = z.infer<typeof createThingSchema>;
```

Import shared atoms from `@lib/schemas/common` if they exist (emailSchema, slugSchema, etc.)
Always export both the schema and the `z.infer<>` type.

### hooks/use{Name}.ts
```typescript
"use client";

import { toast } from "@lib/toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface UseThingsOptions {
  slug: string;
  initialData?: Thing[];  // passed from SSR server component
}

export function useThings({ slug, initialData }: UseThingsOptions) {
  const queryClient = useQueryClient();
  const queryKey = ["things", slug];

  const { data: things = [], isLoading } = useQuery({
    queryKey,
    queryFn: () => getThingsAction(slug),
    initialData,      // use SSR data on first render
    staleTime: 60_000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteThingAction(slug, id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Thing[]>(queryKey);
      queryClient.setQueryData<Thing[]>(queryKey, (old) => (old ?? []).filter((t) => t.id !== id));
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(_err instanceof Error ? _err.message : "Delete failed");
    },
    onSuccess: () => toast.success("Deleted"),
  });

  return {
    things,
    isLoading,
    deleteThing: (id: string) => deleteMutation.mutate(id),
    loading: { delete: deleteMutation.isPending },
    error: { delete: deleteMutation.error?.message ?? null },  // always string | null
  };
}
```

Rules:
- MUST start with `"use client"`
- Accept `initialData` from SSR and pass to `useQuery` as `initialData`
- `error` fields MUST be typed as `string | null` — use `.error?.message ?? null`
- Use `useMutation` for CRUD with optimistic rollback pattern
- Use `useTransition` (not useMutation) only for one-off non-cached flows
- NEVER fetch in `useEffect`

### {name}.client.ts (only if needed for OAuth/browser APIs)
```typescript
"use client";

import { browserAuthService } from "@services/browser";

export async function signInWithProviderClient(provider: "google" | "github") {
  const { error } = await browserAuthService.signInWithOAuth({
    provider,
    options: { redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback` },
  });
  if (error) throw new Error(error.message);
}
```

See `src/modules/auth/auth.client.ts` for OAuth, sign-out, and password sign-in patterns.

## Step 5 — Anti-Patterns Checklist

Before finishing, verify NONE of these exist in the new module:

- ❌ Direct `supabase` call inside `.actions.ts` (must go through service)
- ❌ Direct `supabase` call inside `.service.ts` (must be passed as param)
- ❌ `createRequestContext()` inside `.service.ts`
- ❌ `requirePermission()` inside `.service.ts`
- ❌ Business logic (conditionals, validation) inside `.repository.ts`
- ❌ Repository function called directly from `.actions.ts`
- ❌ `useEffect` for data fetching in hooks
- ❌ Missing `if (error) throw error` after any supabase call in `.repository.ts`
- ❌ Non-serialisable return value from server actions
- ❌ Missing `"use server"` directive in `.actions.ts`
- ❌ Using Supabase `User` or provider SDK types — use `AuthUser` (server) or `AppUser` (UI via `useAuth()`)
- ❌ Importing `@services/supabase/*` or `@supabase/*` outside `src/services/`
- ❌ Feature shipped without tests in `__tests__/`
- ❌ New tests written but full suite not run
- ❌ Existing tests broken and left unfixed

## Step 6 — Tests

Read `.claude/skills/testing-decisions/SKILL.md` to determine validation level. New modules are typically Level 2 (unit) or Level 3 if auth/billing/tenant-sensitive.

See `references/testing_patterns.md` for the complete unit pattern.

The service test MUST:
- `jest.mock()` the repository module (placed BEFORE imports)
- Use typed mocks: `const mockFn = fn as jest.MockedFunction<typeof fn>`
- Use `const supabase = {} as Parameters<typeof someService>[0]`
- Have `describe` per service function
- `beforeEach(() => jest.clearAllMocks())`
- Cover: happy path, input validation errors, repository error propagation, null/not-found cases

After writing tests:
1. Run proportional validation per `testing-decisions` (Level 2: relevant unit tests + code-reviewer; Level 3+: add integration/E2E as required)
2. If any existing test fails, fix it before proceeding
3. A module is not complete until the required validation level passes and code-reviewer passes

## Reference Documentation

- `references/architecture_layers.md` — full call-stack diagram, AppError vs Error, RPC remapping
- `references/module_file_contracts.md` — annotated workspace module examples + all import paths
- `references/testing_patterns.md` — jest.mock hoisting, typed mocks, full test case matrix
