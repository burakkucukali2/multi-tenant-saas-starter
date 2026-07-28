---
name: service-provider
description: Add or switch backend providers (Supabase, Firebase, PocketBase, Appwrite, etc.) using the provider-agnostic service layer. Use when integrating a new BaaS, changing SERVICE_PROVIDER, or moving provider SDK usage behind interfaces.
---

# Service Provider Layer

This project isolates all backend provider SDKs under `src/services/`. Application code (modules, components, server actions, lib helpers) must only import from `@services/*` interfaces and factories — never from `@supabase/*`, `firebase/*`, or provider-specific paths.

---

## 1. Architecture overview

```
src/services/
├── interfaces/                 # Provider-agnostic contracts
│   ├── auth.ts                 # IAuthService, IAuthAdminService + input types
│   ├── database.ts             # IDatabaseClient, IQueryBuilder
│   ├── storage.ts              # IStorageService
│   └── types.ts                # AuthUser, AuthSession, AuthResult, DatabaseResult, …
├── provider/
│   ├── types.ts                # ServiceProviderId, SERVICE_PROVIDER_IDS
│   ├── config.ts               # getServiceProvider() reads SERVICE_PROVIDER env
│   ├── registry-browser.ts     # Client-safe factory dispatch (no next/headers)
│   └── registry-server.ts      # Server-only factory dispatch
├── supabase/                   # Supabase implementation (reference provider)
│   ├── factory-browser.ts      # Browser factories (used by registry-browser)
│   ├── factory-server.ts       # Server factories (used by registry-server)
│   ├── client.ts               # Browser SDK client (internal)
│   ├── server.ts               # Server Component cookie client (internal)
│   ├── route-handler.ts        # Route handler cookie client (internal)
│   ├── service-role.ts         # Service-role SDK client (internal)
│   ├── service-role-database.ts
│   ├── adapters/database-adapter.ts
│   ├── implementations/
│   │   ├── supabase-auth-service.ts
│   │   └── supabase-storage-service.ts
│   ├── mappers.ts              # Provider types → interface types
│   └── types.ts                # Re-exports DatabaseClient = IDatabaseClient
├── {provider}/                 # e.g. firebase/ — same factory split as supabase/
│   ├── factory-browser.ts
│   ├── factory-server.ts
│   ├── mappers.ts
│   └── implementations/
├── index.ts                    # Public server factories + type re-exports
├── server.ts                   # createServerServices, createServerDatabaseClient, …
└── browser.ts                  # browserAuthService, browserStorageService (lazy proxies)
```

**Call flow (application → provider):**

```
Module / action / lib
  → @services/index | @services/server | @services/browser
    → @services/provider/registry-server | registry-browser (reads SERVICE_PROVIDER)
      → @services/{provider}/factory-server | factory-browser
        → implementations + mappers
          → provider SDK (only here)
```

**Factories exposed to the app:**

| Factory | Import | Purpose |
| -------- | ------ | -------- |
| `createServerServices()` | `@services/server` | Server Components / actions: `{ db, auth }` |
| `createServerDatabaseClient()` | `@services/server` | DB only (server) |
| `createServerAuthService()` | `@services/server` | Auth only (server) |
| `createServiceRoleDatabaseClient()` | `@services/index` | Bypass RLS (admin jobs, webhooks) |
| `createServiceRoleAuthAdminService()` | `@services/index` | Admin auth API |
| `createServiceRoleStorageService()` | `@services/index` | Admin storage |
| `createRouteHandlerServices(req, res)` | `@services/index` | OAuth callback / API routes with cookies |
| `createEphemeralAuthService()` | `@services/index` | One-off auth (no session persistence) |
| `createMiddlewareServices(request)` | `@services/index` | Middleware session refresh |
| `copyResponseCookies(source, target)` | `@services/index` | Copy Set-Cookie between NextResponse instances |
| `browserAuthService` | `@services/browser` | Client auth (lazy proxy singleton) |
| `browserStorageService` | `@services/browser` | Client storage (lazy proxy singleton) |

`createRequestContext()` (`src/lib/server/context.ts`) calls `createServerServices()` and returns `{ db, supabase, user, membership? }` where `supabase` is an alias for `db`.

Middleware uses `createMiddlewareServices` via `@lib/proxy/update-session`.

---

## 2. Step-by-step: adding a new provider

### 2.1 Create the provider directory

```
src/services/firebase/
├── factory-browser.ts
├── factory-server.ts
├── mappers.ts
├── client.ts              # optional: browser SDK singleton
├── server.ts              # optional: server SDK
├── implementations/
│   ├── firebase-auth-service.ts
│   └── firebase-storage-service.ts
└── adapters/
    └── database-adapter.ts   # implement IDatabaseClient
```

### 2.2 Implement `factory-browser.ts` and `factory-server.ts`

**Client (`factory-browser.ts`)** — must not import `next/headers`, `next/server`, or server-only SDK helpers:

- `createBrowserAuthService`
- `createBrowserStorageService`

**Server (`factory-server.ts`)** — mirror every export from `src/services/supabase/factory-server.ts`:

- `createServerServices`
- `createServerDatabaseClient`
- `createServerAuthService`
- `createServiceRoleDatabaseClient`
- `createServiceRoleAuthAdminService`
- `createServiceRoleStorageService`
- `createRouteHandlerServices`
- `createEphemeralAuthService`
- `createMiddlewareServices`
- `copyResponseCookies` (or no-op if the provider does not use Next cookie bridging)

Each function returns interface types (`IAuthService`, `IDatabaseClient`, …), not SDK types.

### 2.3 Implement all interface methods

#### `IAuthService` (`src/services/interfaces/auth.ts`)

```typescript
getUser(): Promise<AuthResult<{ user: AuthUser | null }>>;
getSession(): Promise<AuthResult<{ session: AuthSession | null }>>;
signOut(): Promise<AuthResult<Record<string, never>>>;
signInWithPassword(input: SignInWithPasswordInput): Promise<AuthResult<{ session: AuthSession | null }>>;
signInWithOAuth(input: SignInWithOAuthInput): Promise<AuthResult<OAuthSignInData>>;
exchangeCodeForSession(code: string): Promise<AuthResult<{ session: AuthSession | null; user: AuthUser | null }>>;
onAuthStateChange(callback): AuthStateChangeSubscription;
```

#### `IAuthAdminService`

```typescript
getUserById(userId: string): Promise<AuthResult<AuthAdminUserResult>>;
createUser(input: CreateAuthUserInput): Promise<AuthResult<{ user: AuthUser | null }>>;
updateUserById(userId: string, input: UpdateAuthUserInput): Promise<AuthResult<{ user: AuthUser | null }>>;
deleteUser(userId: string, shouldSoftDelete?: boolean): Promise<AuthResult<Record<string, never>>>;
signOut(userId: string, scope?: "global" | "local" | "others"): Promise<AuthResult<Record<string, never>>>;
generateLink(input: GenerateAuthLinkInput): Promise<AuthResult<GeneratedAuthLink>>;
```

#### `IDatabaseClient` / `IQueryBuilder` (`src/services/interfaces/database.ts`)

`IDatabaseClient`:

```typescript
from(table: string): IQueryBuilder;
rpc<T>(fn: string, params?: Record<string, unknown>): Promise<DatabaseResult<T>>;
```

`IQueryBuilder` (fluent, PromiseLike):

```typescript
select(columns?, options?): IQueryBuilder;
insert(values): IQueryBuilder;
update(values): IQueryBuilder;
upsert(values, options?): IQueryBuilder;
delete(): IQueryBuilder;
eq(column, value): IQueryBuilder;
neq(column, value): IQueryBuilder;
in(column, values): IQueryBuilder;
gt(column, value): IQueryBuilder;
is(column, value: null): IQueryBuilder;
order(column, options?): IQueryBuilder;
limit(count): IQueryBuilder;
range(from, to): IQueryBuilder;
maybeSingle(): Promise<DatabaseResult<T>>;
single(): Promise<DatabaseResult<T>>;
```

#### `IStorageService` (`src/services/interfaces/storage.ts`)

```typescript
upload(input: StorageUploadInput): Promise<StorageResult<{ path: string }>>;
download(bucket: string, path: string): Promise<StorageResult<Blob>>;
remove(bucket: string, paths: string[]): Promise<StorageResult<Record<string, never>>>;
getPublicUrl(bucket: string, path: string): string;
```

### 2.4 Map provider types to generic types

In `{provider}/mappers.ts`, map SDK user/session/error shapes to:

- `AuthUser`, `AuthSession`, `AuthError` (`interfaces/types.ts`)
- PostgREST / DB errors → `Error` with optional `code`, `details`, `hint`

Use `src/services/supabase/mappers.ts` as the reference.

### 2.5 Register in the registries

1. Add the id to `SERVICE_PROVIDER_IDS` in `src/services/provider/types.ts`.
2. Import `* as firebaseBrowserFactories from "@services/firebase/factory-browser"`.
3. Import `* as firebaseServerFactories from "@services/firebase/factory-server"`.
4. Add to `IMPLEMENTED_PROVIDERS` in both `registry-browser.ts` and `registry-server.ts`.
5. Add `case "firebase":` branches in each registry file.

### 2.6 Add environment variables

- Set `SERVICE_PROVIDER=firebase` in `.env.local` / deployment env.
- Add provider credentials to `.env.example` with a comment tying them to `SERVICE_PROVIDER=firebase`.
- Do **not** reference provider env vars outside `src/services/{provider}/`.

---

## 3. Environment variable reference

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `SERVICE_PROVIDER` | No (default: `supabase`) | Active backend: `supabase`, `firebase`, `pocketbase`, `appwrite` |
| `NEXT_PUBLIC_SUPABASE_URL` | When `supabase` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | When `supabase` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | When `supabase` | Service role for admin factories |

**Naming convention for new providers:**

- `SERVICE_PROVIDER={id}` — lowercase id matching `ServiceProviderId`
- `NEXT_PUBLIC_{PROVIDER}_*` — browser-safe config
- `{PROVIDER}_*` or `{PROVIDER}_SERVICE_*` — server-only secrets

---

## 4. Type mapping reference (Supabase)

| Supabase SDK | Generic type | Mapper / adapter |
| ------------- | ------------- | ---------------- |
| `User` | `AuthUser` | `mapAuthUser` |
| `Session` | `AuthSession` | `mapAuthSession` |
| Auth `AuthError` | `AuthError` | `mapAuthError` |
| Postgrest error | `Error` (+ code/details/hint) | `mapDatabaseError` |
| `SupabaseClient.from()` | `IDatabaseClient.from()` | `wrapDatabaseClient` |

Repositories accept `IDatabaseClient` as the first parameter (often named `supabase`). Services receive it as a parameter. They never import Supabase.

---

## 5. Verification checklist

- [ ] `rg '@supabase|@services/supabase|firebase/' src --glob '!src/services/**'` returns **no matches**
- [ ] `factory-browser.ts` has no server-only imports; `factory-server.ts` mirrors `supabase/factory-server.ts`
- [ ] Every `IAuthService`, `IAuthAdminService`, `IDatabaseClient`, `IStorageService` method is implemented
- [ ] `SERVICE_PROVIDER_IDS`, `IMPLEMENTED_PROVIDERS`, and both registry `switch` blocks updated
- [ ] `.env.example` documents `SERVICE_PROVIDER` and provider credentials
- [ ] App code imports only `@services/index`, `@services/server`, `@services/browser`, or `@services/interfaces/*`
- [ ] `npm run test` passes (mock `@services/index` or repositories, not provider paths)

---

## 6. Anti-patterns

❌ `import { createClient } from "@supabase/supabase-js"` outside `src/services/`  
❌ `import { … } from "@services/supabase/…"` in modules, components, or `src/lib/`  
❌ Passing a raw Supabase/Firebase client into a repository or service  
❌ Adding provider-specific branches in business logic (`if (process.env.SERVICE_PROVIDER === …)`)  
❌ Using Supabase types (`User`, `Session`) outside `src/services/{provider}/`  
❌ Skipping mappers and returning SDK objects from `IAuthService`  
❌ Registering a provider in `SERVICE_PROVIDER_IDS` without working `factory-browser.ts` + `factory-server.ts`  
❌ Importing `factory-server.ts` from client components or `"use client"` modules  

---

## 7. Quick switch (existing Supabase app)

1. Set `SERVICE_PROVIDER=supabase` (or omit; default is `supabase`).
2. Keep `NEXT_PUBLIC_SUPABASE_*` and `SUPABASE_SERVICE_ROLE_KEY` set.
3. No application code changes required when staying on Supabase.

---

## 8. Browser auth in modules

OAuth and password flows use `browserAuthService` from `@services/browser`, not direct SDK clients:

```typescript
"use client";

import { browserAuthService } from "@services/browser";

export async function signInWithGoogle() {
  const { data, error } = await browserAuthService.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl.toString() },
  });
  if (error) throw new Error(error.message);
  return data;
}
```

See `src/modules/auth/auth.client.ts` for the canonical pattern.
