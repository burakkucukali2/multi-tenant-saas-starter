# Component Taxonomy Reference

## The Four Directories

### 1. `src/components/ui/` — UI Primitives

Reusable, generic, variant-driven components. No business logic. No module imports.

Examples from this codebase:
- `button.tsx` — Button with variant/size CVA
- `badge.tsx` — Badge variants (default, secondary, destructive, outline)
- `input.tsx` — Input field
- `card.tsx` — Card container
- `dialog.tsx` — Base dialog primitive (wraps Radix Dialog)
- `dropdown-menu.tsx` — Dropdown menu primitive
- `avatar.tsx` — Avatar with fallback
- `skeleton.tsx` — Loading skeleton

**Rules:**
- Export both the component and the variants constant if CVA is used
- Add `data-slot="component-name"` attribute
- Export from barrel file `src/components/ui/index.ts` — new UI primitives MUST be added here
- Never import from `@modules/*` or `@components/features/*`

### 2. `src/components/shared/` — Shared Components

Reusable across multiple features/modules. May compose UI primitives. No module-specific logic.

Examples from this codebase:
- `common-dialog.tsx` — Configurable dialog used by feature components
- `empty-state.tsx` — Empty state with title, description, and optional CTA
- `page-header.tsx` — Standard page header with title and actions slot
- `loading-spinner.tsx` — Centered spinner

**Rules:**
- Never import from `@modules/*`
- Only import from `@components/ui`, `@lib`, or `@components/shared`
- No RBAC checks inside — pass permissions as props if conditional rendering is needed
- May be server or client components depending on whether they have interactivity

### 3. `src/components/features/{module}/` — Feature Components

Components tied to a specific module/feature. Not intended for reuse elsewhere.

Examples from this codebase:
- `src/components/features/workspace/members-list.tsx`
- `src/components/features/billing/pricing-card.tsx`
- `src/components/features/admin/users-table.tsx`

**Rules:**
- Always receive `initialData` from a parent server component
- Use the module's hook (e.g., `useMembers`) for state and mutations
- Never call actions directly — go through the hook
- Co-located inside `src/components/features/{module}/` not inside the module directory itself

**Alternative location:** If a feature component is small and tightly coupled to a single page, it can live directly alongside the page in the `src/app/` directory. Use `features/` for components shared across 2+ pages within the same module.

### 4. `src/components/layout/` — Layout Components

Page shells, navigation, sidebar, header.

Examples:
- `src/components/layout/sidebar.tsx`
- `src/components/layout/workspace-nav.tsx`
- `src/components/layout/user-nav.tsx`

**Rules:**
- Typically server components (no interactivity)
- May import from `@modules/*` for data (e.g., getting user workspaces)
- Use `async` for server-side data fetching

---

## The SSR Data Flow Pattern

```
page.tsx (server component)
  │
  │  const data = await getSomeData(slug);
  │
  ▼
FeatureComponent.tsx  (receives initialData as prop)
  │
  │  const { items } = useSomeHook({ slug, initialData });
  │                               ↑
  │                   passed to useQuery as initialData
  │                   → no loading flash on first render
  ▼
useQuery renders from cache immediately
```

Always pass SSR data as `initialData` to avoid the loading flash on first render.

---

## Barrel Export Convention

All UI primitives must be exported from `src/components/ui/index.ts`.
When adding a new UI primitive, add its export to this file:

```typescript
// src/components/ui/index.ts
export * from "./button";
export * from "./badge";
export * from "./input";
// ... add new primitives here
```

Shared components do NOT use a barrel — import directly:
```typescript
import { CommonDialog } from "@components/shared/common-dialog";
import { EmptyState } from "@components/shared/empty-state";
```

---

## When to Co-locate vs Separate

Co-locate a component in `app/` when:
- It's used by exactly one page
- It has no reuse potential
- It's a small rendering concern (e.g., a loading skeleton specific to one page section)

Use `src/components/features/{module}/` when:
- Multiple pages within the module use it
- It's testable in isolation
- It has its own state management via a hook

---

## Component Naming

- Filename: `kebab-case.tsx` (`members-list.tsx`, `pricing-card.tsx`)
- Export: PascalCase (`MembersList`, `PricingCard`)
- One component per file (exception: small sub-components used only within the same file)
