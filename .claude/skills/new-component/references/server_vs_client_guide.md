# Server vs Client Component Decision Guide

## Decision Flowchart

```
Does this component need any of:
  useState / useReducer / useRef
  useEffect / useLayoutEffect
  onClick / onChange / onSubmit / any event handler
  Browser APIs (window, document, navigator)
  useTransition / useMutation / useQuery
  useAuth / useTranslations / useRouter / useParams
  ?
         │
    NO   │   YES
         │
         ▼          ▼
   SERVER          CLIENT
   component       component
   (default)       (add "use client")
```

**When in doubt, keep it server.** A component that only maps over data and renders JSX is almost always a server component.

---

## The Minimal Client Boundary Pattern

Don't make an entire page client-side because one interactive part needs state.
Instead, split into server outer + client inner:

```typescript
// page.tsx — server component (fetches data)
import { MembersTable } from "./members-table";

export default async function MembersPage({ params }) {
  const data = await getMembersData(params.slug);
  return (
    <div>
      <h1>Members</h1>
      {/* Pass SSR data to the client component */}
      <MembersTable slug={params.slug} initialData={data.members} />
    </div>
  );
}

// members-table.tsx — client component (only the interactive part)
"use client";
export function MembersTable({ slug, initialData }) {
  const { members, deleteMember } = useMembers({ slug, initialData });
  return <table>...</table>;
}
```

---

## The SSR initialData Pattern

```
Server Component (page.tsx)
  │
  │  1. Call service/action to get data
  │  2. Pass as initialData prop
  │
  ▼
Client Component
  │
  │  3. const { data } = useQuery({
  │       queryKey: ["key"],
  │       queryFn: () => getDataAction(id),
  │       initialData,          ← pre-populated from SSR
  │       staleTime: 60_000,
  │     })
  │
  ▼
  No loading flash on first render.
  Data is fresh from server.
  Client can refetch when stale.
```

Always pass SSR data as `initialData` to avoid the loading flash.
Never pass SSR data as component state — use react-query's `initialData`.

---

## useTransition vs useMutation

### useTransition — one-off non-cached flows

Use when:
- The action doesn't need optimistic updates
- There's no cache to invalidate
- It's a one-directional flow (form submit, accept invite, complete onboarding)

```typescript
"use client";
import { useTransition } from "react";

const [isPending, startTransition] = useTransition();

const handleSubmit = (formData: FormData) => {
  startTransition(async () => {
    await completeOnboardingAction(formData);
    // redirect handled by server action via redirect()
  });
};
```

### useMutation — CRUD with cache

Use when:
- The action modifies data that is also displayed
- You need optimistic updates (instant UI response)
- You need rollback on error
- You need cache invalidation after success

```typescript
"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const queryClient = useQueryClient();
const queryKey = ["members", slug];

const deleteMutation = useMutation({
  mutationFn: (id: string) => deleteMemberAction(slug, id),
  onMutate: async (id) => {
    await queryClient.cancelQueries({ queryKey });
    const previous = queryClient.getQueryData(queryKey);
    queryClient.setQueryData(queryKey, (old) => old.filter((m) => m.id !== id));
    return { previous };  // for rollback
  },
  onError: (_err, _id, context) => {
    if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    toast.error("Failed to remove member");
  },
  onSuccess: () => toast.success("Member removed"),
});
```

---

## Server Components That Fetch Data

Server components can be async and fetch data directly:

```typescript
// layout.tsx or page.tsx
import { createRequestContext } from "@lib/server/context";
import { getWorkspaceMembersService } from "@modules/workspace/workspace.service";

export default async function MembersPage({ params }) {
  const { supabase, membership } = await createRequestContext(params.slug);
  const members = await getWorkspaceMembersService(supabase, membership.workspace.id);

  return <MembersList slug={params.slug} initialData={members} />;
}
```

Use `Promise.all` for parallel fetches:

```typescript
const [members, billing] = await Promise.all([
  getMembersService(supabase, workspaceId),
  getBillingService(supabase, workspaceId),
]);
```

---

## useAuth() — Client-Only

`useAuth()` only works in client components inside `AuthProvider`.
For server components, auth comes from `createRequestContext()`.

```typescript
// ✅ Client component
"use client";
import { useAuth } from "@modules/auth/hooks/use-auth";
const { user, loading } = useAuth();

// ✅ Server component / action
import { createRequestContext } from "@lib/server/context";
const { user } = await createRequestContext();
```

---

## next-intl: Server vs Client

```typescript
// ✅ Server component (async)
import { getTranslations } from "next-intl/server";
const t = await getTranslations("settings");

// ✅ Client component
"use client";
import { useTranslations } from "next-intl";
const t = useTranslations("settings");

// ❌ DO NOT use useTranslations in a server component
// ❌ DO NOT use getTranslations in a client component
```

---

## When NOT to Use a Client Component

These patterns don't require `"use client"`:
- Mapping over an array and rendering list items
- Conditional rendering based on props
- Composing other server components
- Rendering static content
- Formatting dates/numbers (use utility functions)
- Displaying data from SSR props

If you're adding `"use client"` for any of these reasons — reconsider.
