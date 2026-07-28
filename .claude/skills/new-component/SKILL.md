---
name: new-component
description: Create a UI component for this Next.js SaaS codebase following the project's exact patterns — server-first default, CVA variants, Tailwind CSS 4 design tokens, cn() for class merging, shadcn/radix-ui primitives, and shared layout components. Use when building any new UI element, card, form, dialog, or page section.
---

# new-component

You are building a UI component for this production Next.js 16 SaaS app.
Read every rule before writing code. This skill overrides generic React patterns.

## Step 1 — Classify the Component

Determine which category before choosing a file location:

| Type | Lives in | When to use |
|---|---|---|
| **UI Primitive** | `src/components/ui/` | Reusable, variant-driven (Button, Badge, Card, Input, etc.) |
| **Shared** | `src/components/shared/` | Reusable across features, no module-specific logic |
| **Feature** | `src/components/features/{module}/` | Specific to one module/page, won't be reused elsewhere |
| **Layout** | `src/components/layout/` | Page shells, sidebars, navigation |

Run the scaffolding script after deciding:

```bash
python .claude/skills/new-component/scripts/scaffold_component.py <ComponentName> --type ui|shared|feature|layout [--module module-name]
```

## Step 2 — Server vs Client Decision

**Default: server component** (no directive needed).

Add `"use client"` ONLY when the component requires at least one of:
- `useState`, `useEffect`, `useRef`, or any React hook
- Event handlers (`onClick`, `onChange`, `onSubmit`, etc.)
- Browser APIs (`window`, `document`, `navigator`)
- `useTransition`, `useMutation`, `useQuery`, `useAuth`
- `useTranslations` from next-intl (use `getTranslations` in server components instead)

If a component only receives props and renders markup → it is a **server component**.

For large interactive components: split into a server outer shell + a small `"use client"` inner piece.

## Step 3 — Styling Rules (MANDATORY)

✅ Tailwind CSS 4 utility classes only  
✅ Design system tokens for ALL colors: `text-primary`, `bg-muted`, `border-border`, etc.  
✅ `cn()` from `@lib/utils` for all conditional class merging  
✅ CVA (`class-variance-authority`) for any component with 2+ visual variants  
✅ Lucide React for all icons — consistent sizing with `className="size-4"` (see below)  

❌ NO inline styles  
❌ NO hardcoded hex/rgb/hsl colors  
❌ NO arbitrary Tailwind color values like `bg-[#ff0000]`  
❌ NO new icon sets — always use Lucide React  
❌ Component file over 120 lines — extract sub-components or use folder structure
❌ Code comments inside component files
❌ Hardcoded user-visible strings — all text through next-intl  

Lucide icon sizing:
- `size-3` — extra small (helper text, badges)
- `size-4` — default (buttons, list items)
- `size-5` — medium (page headers, primary actions)
- `size-6` — large (empty states, feature icons)

## Step 4 — Component Anatomy by Type

### UI Primitive (src/components/ui/)

Follow the exact pattern from `src/components/ui/button.tsx`:

```typescript
import * as React from "react";
import { cn } from "@lib/utils";
import { type VariantProps, cva } from "class-variance-authority";
import { Slot } from "radix-ui";

// 1. Define CVA with base classes and all variants
const thingVariants = cva(
  "base-classes-that-always-apply",
  {
    variants: {
      variant: {
        default: "...",
        outline: "...",
        ghost: "...",
      },
      size: {
        default: "...",
        sm: "...",
        lg: "...",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

// 2. Props: ComponentProps + VariantProps + asChild
function Thing({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof thingVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "div";

  return (
    <Comp
      data-slot="thing"          // data-slot for CSS selector targeting
      data-variant={variant}     // data-variant for conditional styling
      className={cn(thingVariants({ variant, size, className }))}
      {...props}
    />
  );
}

// 3. Export both component AND variants constant (variants used by asChild consumers)
export { Thing, thingVariants };
```

### Shared Component (src/components/shared/)

```typescript
// No "use client" unless it has interactivity
interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  );
}
```

Rules for shared components:
- Never import from a specific module (`@modules/...`)
- Only import from `@components/ui`, `@lib`, or `@components/shared`
- No RBAC checks — pass permissions as props if needed

### Feature Component (src/components/features/{module}/)

```typescript
"use client";

import { useMembers } from "@modules/workspace/hooks/useMembers";
import type { Member } from "@modules/workspace/types";

interface MembersListProps {
  slug: string;
  initialData: Member[];   // SSR data from server component parent
}

export function MembersList({ slug, initialData }: MembersListProps) {
  const { members, deleteMember, loading } = useMembers({ slug, initialData });

  return (
    <ul>
      {members.map((m) => (
        <li key={m.id}>
          {m.email}
          <button onClick={() => deleteMember(m.id)} disabled={loading.delete}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
```

Rules:
- Import the module hook (e.g., `useMembers`) — not the action directly
- Receive `initialData` from the parent server component
- Display errors with `toast.error()` (handled inside hook) — not inline error renders for mutations
- Use `useTransition` for one-off form submissions; `useMutation` for CRUD with optimistic updates

### Dialog Pattern

```typescript
"use client";
import { useState } from "react";
import { CommonDialog } from "@components/shared/common-dialog";

export function DeleteWorkspaceDialog({ workspaceId, onDeleted }: Props) {
  const [open, setOpen] = useState(false);

  const handleConfirm = async () => {
    await deleteWorkspaceAction(workspaceId);
    setOpen(false);   // close only on success
    onDeleted();
  };

  return (
    <>
      <button onClick={() => setOpen(true)}>Delete workspace</button>
      <CommonDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete workspace"
        description="This action cannot be undone."
      >
        <button onClick={handleConfirm}>Confirm delete</button>
      </CommonDialog>
    </>
  );
}
```

Rules:
- Use `CommonDialog` from `@components/shared` for all dialogs
- Controlled `open` state: `const [open, setOpen] = useState(false)`
- Close dialog on mutation **success only** — never on pending state

### Form with Server Action

```typescript
"use client";
import { useTransition } from "react";

// ✅ useTransition for one-off non-cached flows (onboarding, invite acceptance)
export function OnboardingForm() {
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => completeOnboardingAction(formData));
  };

  return <form onSubmit={handleSubmit}>...</form>;
}

// ✅ useMutation for CRUD that needs cache invalidation or optimistic updates
// Use the module hook (e.g., useWorkspace) which internally uses useMutation
```

## Step 5 — Auth-Dependent UI Gate

Any component rendering user-specific content MUST gate the render:

```typescript
"use client";
import { useAuth } from "@modules/auth/hooks/use-auth";

export function UserMenu() {
  const { user, loading } = useAuth();
  if (loading) return <Skeleton className="size-8 rounded-full" />;
  if (!user) return null;
  return <Avatar src={user.avatarUrl} />;
}
```

❌ Never render user-specific UI before `loading === false`.

## Step 6 — i18n

For all user-visible text, use next-intl:

```typescript
// In client components:
import { useTranslations } from "next-intl";
const t = useTranslations("settings.members");

// In server components:
import { getTranslations } from "next-intl/server";
const t = await getTranslations("settings.members");
```

Check existing `messages/` JSON files before creating new keys.
Common reusable keys live in the `"common"` namespace (cancel, save, delete, confirm, loading, etc.)

## Step 7 — Anti-Patterns Checklist

Before finishing, verify NONE of these exist:

- ❌ `"use client"` on a component that only receives props and renders markup
- ❌ Calling a server action directly in a component — use a hook or `useTransition`
- ❌ Calling `useAuth()` in a server component
- ❌ Fetching data in `useEffect` — use react-query or server components
- ❌ Hardcoded colors or inline styles
- ❌ Missing `cn()` when combining conditional Tailwind classes
- ❌ Using provider `User` / `AuthUser` in UI — use `AppUser` from `useAuth()`
- ❌ Rendering auth-dependent UI before `loading === false`
- ❌ Not passing `initialData` to a feature component that has SSR data available
- ❌ Component file exceeds 120 lines
- ❌ Code comments added
- ❌ Any hardcoded string (label, placeholder, aria-label, alt text)
- ❌ Non-kebab-case filename

## Step 8 — Skeleton Loaders (MANDATORY for every new page and tab)

Every new page or tab **must ship with a dedicated skeleton component** alongside its real component. Generic placeholder skeletons are forbidden.

### Rules

1. **1:1 layout match** — The skeleton must replicate the exact spacing, sizing, structure, and component placement of the real UI. A reader looking at the skeleton should be able to identify every section without seeing the real component.

2. **No generic placeholders** — Do not use a single full-width bar or a spinner to represent a complex layout. Each distinct section (card, table, form row, metric row, etc.) must have its own skeleton equivalent.

3. **Static sections render immediately** — Titles, tab headings, and other static content that does not depend on async data must render as real text, not as shimmer bars. Use `useTranslations` (client) or `getTranslations` (server) to supply the real string.

4. **One file per tab/page** — Place the skeleton in the same folder as the real component, named `[component]-skeleton.tsx`. Never share a single skeleton across multiple different pages.

5. **Prevent layout shift** — Skeleton dimensions must match the real content closely enough that swapping skeleton → real content causes no visible reflow.

### Pattern — settings tab skeleton

```typescript
"use client";

import { Card, CardContent, CardHeader } from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";
import { useTranslations } from "next-intl";

import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsExampleTabSkeleton() {
  const t = useTranslations("settings.example");

  return (
    <div className="space-y-6">
      {/* Title renders immediately — no skeleton */}
      <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />

      {/* Data-driven content uses Skeleton */}
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-9 w-full rounded-md" />
        </CardContent>
      </Card>
    </div>
  );
}
```

### Pattern — admin page skeleton (Suspense-based)

```typescript
// Page shell (server component) — title outside Suspense, renders instantly
export default async function ExamplePage() {
  const t = await getTranslations("admin.example");
  return (
    <div>
      <AdminPanelTitleGroup title={t("title")} subtitle={t("subtitle")} />
      <Suspense fallback={<ExampleTableSkeleton />}>
        <ExampleContent />
      </Suspense>
    </div>
  );
}

// Skeleton — mirrors the table/content structure exactly
export function ExampleTableSkeleton() {
  return (
    <div className="rounded-lg border border-border">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border last:border-0">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="ml-auto h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
```

### Anti-patterns

- ❌ Skeleton title/heading as a shimmer bar when the real text is statically known
- ❌ Single `<Skeleton className="h-64 w-full" />` for a multi-section layout
- ❌ Skeleton dimensions that differ significantly from the real content (causes layout shift)
- ❌ Missing skeleton for a new page or tab
- ❌ Sharing one skeleton across structurally different pages

## Reference Documentation

- `references/component_taxonomy.md` — what lives where with real codebase examples
- `references/cva_tailwind_patterns.md` — design tokens, CVA signature, Lucide sizing, `data-slot`
- `references/server_vs_client_guide.md` — decision flowchart, SSR initialData pattern
