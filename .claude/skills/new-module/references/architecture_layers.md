# Architecture Layers Reference

## The Four-Layer Call Stack

```
Browser / React Component
  │
  ▼
Server Action  (.actions.ts)
  │  "use server"
  │  1. createRequestContext()    ← auth + user + optional workspace membership
  │  2. requirePermission()       ← RBAC gate (before ANY data access)
  │  3. call service function
  │
  ▼
Service  (.service.ts)
  │  receives supabase as param
  │  business logic, validation, error mapping
  │  calls repository functions
  │
  ▼
Repository  (.repository.ts)
  │  receives IDatabaseClient as param (often named supabase)
  │  ONLY database queries/RPCs via db.from() / db.rpc()
  │  always checks { data, error } — throws error
  │
  ▼
Service layer → active provider (Supabase, etc.)
```

**Hard rules:**
- Actions → Services → Repositories. Never skip or reverse layers.
- Services never import from `.actions.ts`. Repositories never import from `.service.ts`.
- Components never call repositories or services directly.

---

## createRequestContext() — The Auth Gate

File: `src/lib/server/context.ts`

```typescript
// Without workspace (user-scoped actions):
const { db, supabase, user } = await createRequestContext();

// With workspace (workspace-scoped actions):
const { db, supabase, user, membership } = await createRequestContext(slug);
// membership = { workspace: { id, name, slug }, role: Role, capabilities: WorkspaceCapabilities }
// supabase is an alias for db (both are IDatabaseClient)
// Throws if workspace not found or user is not a member.
```

`createRequestContext()` internally:
1. Calls `createServerServices()` → `{ db, auth }`
2. Calls `requireUser(auth)` — throws `AppError("Unauthorized", 401)` if not authenticated
3. Calls `requireActiveProfile(db, user.id)` — throws if user is banned or soft-deleted
4. (If slug provided) Calls `getWorkspaceBySlug(db, …)` — throws `Error("Workspace not found")` if not a member

**Never recreate this logic.** Always use `createRequestContext()` as the first statement.

---

## requirePermission() — The RBAC Gate

File: `src/lib/rbac/index.ts`

```typescript
import { requirePermission } from "@lib/rbac";
import type { Role } from "@lib/rbac/types";

// In an action, after createRequestContext:
requirePermission(membership.role as Role, "workspace:update");
// Throws Error("Forbidden") if role lacks permission.
```

Call `requirePermission()` in the action BEFORE calling the service. Never call it inside a service (services receive already-validated calls).

Exception: `removeMemberService` in the workspace module calls `requirePermission` internally because the permission check depends on business logic (self-removal vs. removing others). This pattern is acceptable when the check is tightly coupled to a business rule.

Available permissions:
```
workspace:delete   — owner only
workspace:update   — owner, admin
member:invite      — owner, admin
member:remove      — owner, admin
member:updateRole  — owner, admin
```

---

## AppError vs Error — When to Use Each

### `AppError` — for HTTP-mapped errors in actions and API routes
```typescript
import { AppError } from "@lib/server/errors";

throw new AppError("Unauthorized", 401);
throw new AppError("Forbidden", 403);
throw new AppError("Not Found", 404);
```
Use in: server actions, API routes, proxy edge guards, guard functions.
Never use in services — services don't know about HTTP.

### `Error` — for business domain failures in services
```typescript
throw new Error("Workspace name cannot be empty");
throw new Error("Owner cannot leave workspace");
throw new Error("Invite already accepted");
```
Use in: services only. The message is user-facing — make it human-readable.

---

## RPC Error Remapping Pattern

When a service calls an RPC, the RPC raises `EXCEPTION` with ALL_CAPS error codes.
Services must catch and map these to readable messages:

```typescript
// In {name}.service.ts:
function mapThingError(msg: string): string {
  if (msg.includes("THING_NOT_FOUND")) return "Item not found.";
  if (msg.includes("THING_ALREADY_EXISTS")) return "An item with this name already exists.";
  return "Something went wrong. Please try again.";
}

export async function doThingService(supabase: IDatabaseClient, id: string) {
  try {
    await doThingRPC(supabase, id);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(mapThingError(msg));
  }
}
```

The repository throws raw Supabase/PostgreSQL errors. The service is responsible for catching and remapping RPC errors before they reach the action.

---

## Server Data Loaders — When to Create One

Create `src/modules/{name}/server/get{Name}Data.ts` ONLY when:
- A page component needs 3+ independent service calls
- Those calls can run in parallel with `Promise.all`
- The data is passed as `initialData` to client components

```typescript
// src/modules/workspace/server/getSettingsData.ts
export async function getSettingsData(slug: string) {
  const { supabase, membership } = await createRequestContext(slug);
  const [members, workspace, billing] = await Promise.all([
    getWorkspaceMembersService(supabase, membership.workspace.id),
    getWorkspaceService(supabase, membership.workspace.id),
    getBillingService(supabase, membership.workspace.id),
  ]);
  return { members, workspace, billing };
}
```

Do NOT create a server data loader for a single-service fetch. Just call the action or service directly in the page component.

---

## Service Layer Import Paths

| Context | API | Import |
|---|---|---|
| Server actions / RSC (via context) | `createRequestContext()` → `db` / `supabase` | `@lib/server/context` |
| Server actions (direct) | `createServerServices()` | `@services/server` |
| Route handlers / OAuth | `createRouteHandlerServices(req, res)` | `@services/index` |
| Middleware | `createMiddlewareServices(request)` | `@services/index` |
| Service role | `createServiceRoleDatabaseClient()` | `@services/index` |
| Browser OAuth / auth | `browserAuthService` | `@services/browser` |

Repository and service param type:
```typescript
import type { IDatabaseClient } from "@services/interfaces/database";
```

Never import `@supabase/*` or `@services/supabase/*` outside `src/services/`. See `.claude/skills/service-provider/SKILL.md`.
