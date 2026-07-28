# Production SaaS Starter — Platform Documentation

> **Version:** 0.1.0 · **Stack:** Next.js 16, React 19, Supabase, Stripe, Resend  
> **Last audited:** June 2026

This document reverse-engineers the running system design. It is intended to replace live onboarding sessions for developers and technical product owners.

---

## Table of contents

1. [Executive Overview](#executive-overview)
2. [Getting Started](#getting-started)
3. [Architecture](#architecture)
4. [Multi-Tenancy](#multi-tenancy)
5. [Authentication & Authorization](#authentication--authorization)
6. [Admin Platform](#admin-platform)
7. [Workspace Features](#workspace-features)
8. [Billing & Subscriptions](#billing--subscriptions)
9. [Internationalization](#internationalization)
10. [AI & Agent System](#ai--agent-system)
11. [Database](#database)
12. [APIs & Actions](#apis--actions)
13. [Components Library](#components-library)
14. [Configuration Reference](#configuration-reference)
15. [Integrations](#integrations)
16. [Customization Guide](#customization-guide)
17. [Developer Guide](#developer-guide)
18. [Operations Guide](#operations-guide)
19. [Glossary](#glossary)
20. [Audit Notes](#audit-notes)

---

# Executive Overview

## Product overview

**Production SaaS Starter** is a production-oriented B2B SaaS foundation: multi-tenant workspaces, subscription billing, platform administration, referrals/promos, enterprise deals, usage metering, and full i18n. It is not a minimal demo — it encodes real patterns (RLS, RPCs, webhook idempotency, dual RBAC layers, service-provider abstraction).

**What it is not (today):** There is no in-app AI/agent product feature. The `projects` workspace area is a UI placeholder. README at repo root is still the default `create-next-app` stub.

## Target audience

| Audience | Use this kit for |
|----------|------------------|
| SaaS founders | Launch workspace-based products with billing day one |
| Agencies | White-label multi-tenant backends with admin tooling |
| Platform engineers | Reference architecture for Next.js + Supabase + Stripe |
| Product teams | Understand journeys: onboarding → workspace → billing → admin |

## Main capabilities

| Domain | Capabilities |
|--------|--------------|
| **Tenancy** | Workspaces (slug-scoped), memberships, invites |
| **Auth** | Email/password, OAuth, 2FA (email OTP), password reset (Resend), profile lifecycle |
| **Billing** | Stripe Checkout, subscriptions, upgrades/downgrades, trials, grace periods, invoices, payment methods, portal |
| **Commercial** | Plans catalog, promo codes, referrals, enterprise custom pricing |
| **Governance** | Workspace RBAC (owner/admin/member), platform RBAC (super_admin/platform_admin/platform_viewer) |
| **Operations** | Admin dashboard, user/workspace moderation, audit logs, usage admin |
| **Compliance** | Per-locale Terms/Privacy in DB |
| **Analytics** | Recharts dashboard primitives |

## Business value

- **Time-to-market:** Pre-built tenant model, billing webhooks, and admin console avoid months of undifferentiated work.
- **Security posture:** Authorization enforced in PostgreSQL RLS + server actions, not only UI.
- **Commercial flexibility:** Seat-based plans, usage limits, enterprise overrides, promo/referral programs.
- **Global-ready:** Four locales with localized URL paths and email templates.

## Platform architecture overview

```mermaid
flowchart TB
  subgraph Client
    Browser[Browser / React 19]
    RQ[TanStack Query]
    AuthP[AuthProvider]
  end

  subgraph NextJS[Next.js App Router]
    RSC[Server Components]
    SA[Server Actions]
    API[API Routes]
    Proxy[src/proxy.ts]
  end

  subgraph Services[src/services]
    Factory[Provider Factories]
    Supa[Supabase Adapter]
  end

  subgraph Data[Supabase PostgreSQL]
    RLS[RLS Policies]
    RPC[SECURITY DEFINER RPCs]
  end

  subgraph External
    Stripe[Stripe]
    Resend[Resend]
  end

  Browser --> Proxy
  Proxy --> RSC
  Proxy --> SA
  Browser --> RQ --> SA
  SA --> Factory --> Supa --> RLS
  API --> Factory
  API --> Stripe
  SA --> Resend
  Stripe --> API
```

**Why this shape:** Clear separation lets you swap Supabase for another BaaS (`SERVICE_PROVIDER`), keep business rules testable in services, and confine Stripe/Resend to known integration points.

---

# Getting Started

## Installation

```bash
git clone <repo-url>
cd production-saas-starter
npm install
```

**Requirements:** Node 20+, npm, PostgreSQL client (`psql`) for `db:migrate`, Supabase project, Stripe account, Resend account.

## Local development

```bash
cp .env.example .env.local
# Fill all required variables (see Configuration Reference)
npm run db:migrate   # requires DATABASE_URL
npm run sync:plans   # syncs seeded plans to Stripe
npm run dev
```

Open `http://localhost:3000` (default locale `en` uses unprefixed paths).

## Environment setup

Copy `.env.example` → `.env.local`. Critical groups:

1. **App:** `NEXT_PUBLIC_APP_URL`
2. **Supabase:** URL, anon key, service role key
3. **Stripe:** secret, publishable, webhook secret
4. **Resend:** `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (see audit note: example file lists `RESEND_FROM_DOMAIN`)

Bootstrap the singleton super admin after schema apply:

1. Set `SUPER_ADMIN_EMAIL` in the environment to the designated operator email.
2. Ensure that user has signed up (auth user + profile exist) with no workspace memberships.
3. Run `npm run bootstrap:super-admin` (uses `SUPABASE_SERVICE_ROLE_KEY`).

Additional platform staff (`platform_admin`, `platform_viewer`) are invited from `/admin/platform-admins` by the super admin after bootstrap.

## Required services

| Service | Role | Required? |
|---------|------|-------------|
| Supabase | Auth + PostgreSQL + RLS | Yes |
| Stripe | Payments + subscriptions | Yes (for billing features) |
| Resend | Transactional email | Yes (invites, 2FA, reset) |

## Deployment overview

Typical: **Vercel** (Next.js) + **Supabase Cloud** + **Stripe webhooks** pointing to `/api/stripe/webhook`. Set all env vars in Vercel. Run schema via `db:migrate` or SQL Editor once per environment. Register Stripe webhook events (see Integrations). No built-in background job runner — scheduled tasks would be external (e.g. Supabase cron, Vercel cron) calling RPCs like `cleanup_expired_invites`.

---

# Architecture

## High-level architecture

Four layers, strict call order:

```
UI (RSC / Client) → Server Actions / API Routes → Services → Repositories → DB (RLS/RPC)
```

| Layer | Responsibility | Location |
|-------|----------------|----------|
| **Presentation** | Pages, layouts, feature components | `src/app/`, `src/components/` |
| **Application** | Auth context, guards, orchestration | `src/lib/server/`, `*.actions.ts` |
| **Domain** | Business rules | `src/modules/*/ *.service.ts` |
| **Data** | Queries only | `src/modules/*/ *.repository.ts`, SQL schema |

## Folder structure

```
production-saas-starter/
├── src/
│   ├── app/                    # Next.js App Router (locale + route groups)
│   ├── components/             # UI: ui/, features/, layout/, landing/, analytics/, pricing/
│   ├── modules/                # Domain modules (16 dirs, 2 empty placeholders)
│   ├── services/               # Provider abstraction (Supabase implemented)
│   ├── lib/                    # Shared: rbac, server, stripe, email, i18n, schemas
│   ├── messages/               # next-intl JSON (en, tr, ru, de)
│   ├── design-system/          # Layout/pattern tokens
│   └── proxy.ts                # Session + i18n + auth redirects (replaces middleware.ts)
├── i18n/                       # routing.ts, request.ts, navigation.ts
├── supabase/migrations/schema/ # Canonical SQL (not timestamp migrations)
├── .claude/skills/             # Cursor/Claude dev workflows (not product AI)
├── docs/                       # This documentation
└── CLAUDE.md                   # Developer contract
```

## Domain boundaries

| Module | Boundary |
|--------|----------|
| `auth` | Identity, profiles, onboarding routing |
| `workspace` | Tenants, members, invites |
| `billing` | Stripe lifecycle, checkout, plan changes |
| `admin` | Platform operations (users, workspaces, plans) |
| `platform-admins` | Who may access `/admin` |
| `enterprise` | Custom workspace contracts |
| `usage` | Metering vs plan limits |
| `promo` / `referral` | Discounts and attribution |
| `legal` | Terms/privacy content |
| `otp` | 2FA |
| `password-reset` | Token-based reset |
| `settings` / `navigation` | UI config only (no DB) |

## Layered architecture

**Server action pattern** (`src/lib/server/context.ts`):

1. `createRequestContext()` or `createRequestContext(slug)` — auth + profile + optional workspace membership
2. `requirePermission(role, permission)` — workspace RBAC
3. Service function — business logic
4. Repository — `IDatabaseClient` queries/RPCs

**Admin actions** use `createAdminContext()` / `createAdminContextWithPermission()` from `src/lib/server/admin-context.ts`.

## Request lifecycle

```mermaid
sequenceDiagram
  participant U as User
  participant P as proxy.ts
  participant I as next-intl
  participant L as Layout
  participant A as Action/Service
  participant D as PostgreSQL

  U->>P: HTTP request
  P->>P: updateSession (Supabase cookies)
  P->>I: locale detection / redirect
  alt protected route
    P->>P: redirect to login if no session
  end
  P->>L: render RSC page
  L->>A: server action (optional)
  A->>A: createRequestContext
  A->>D: RLS-scoped query / RPC
  D-->>A: rows
  A-->>U: result / revalidate
```

**Where:** `src/proxy.ts`, `src/lib/proxy/update-session.ts`, route layouts under `src/app/[locale]/`.

## Data flow

**Read (SSR):** Page → `server/get*Data.ts` loaders → parallel repository calls → props to server components.

**Write:** Client hook → server action → service → repository/RPC → `revalidatePath` / React Query invalidation.

**Webhooks:** Stripe POST → `api/stripe/webhook` → service-role DB → idempotent `stripe_events` → subscription state sync.

## Tenant isolation model

Isolation is **workspace-scoped**, not row-level tenant_id on every table:

- `workspaces.id` is the tenant key.
- `memberships` links `auth.users` → `workspaces` with a role.
- RLS policies use `workspace_id IN (SELECT workspace_id FROM memberships WHERE user_id = auth.uid())`.
- Server actions pass `slug` → `createRequestContext(slug)` so handlers never trust client-supplied workspace IDs alone.

**Platform admins** bypass some restrictions via `SECURITY DEFINER` RPCs and `is_platform_admin()`, but RLS prevents platform admins from creating normal tenant workspaces (by design).

---

# Multi-Tenancy

## Tenant model

| Concept | Implementation |
|---------|----------------|
| **Tenant** | One `workspaces` row |
| **Tenant key** | `workspaces.id` (UUID); URL uses unique `slug` |
| **User** | `profiles` 1:1 with `auth.users` |
| **Membership** | `memberships(user_id, workspace_id, role)` |

There is no separate "organization" table above workspace — **workspace is the organization**.

## Workspace model

- Created via RPC `create_workspace` (onboarding or admin).
- Owner is the creating user (`role = owner`).
- Settings: name, slug (immutable in UI flows — slug set at creation).
- Ban flag: `workspaces.is_banned` blocks tenant access platform-wide.

## Organization model

N/A as a distinct entity. Enterprise deals attach to a workspace via `enterprise_subscriptions`.

## Tenant isolation

| Mechanism | Purpose |
|-----------|---------|
| PostgreSQL RLS | Enforces membership on SELECT/INSERT/UPDATE/DELETE |
| `createRequestContext(slug)` | Server-side membership proof |
| RPC guards | Mutations that span tables use `SECURITY DEFINER` + explicit checks |
| Stripe | `stripe_customer_id` per subscription row, scoped to workspace |

## Workspace switching

- UI: workspace switcher in `WorkspaceShell` (`src/components/layout/workspace/`).
- Data: `getUserWorkspaces` returns all memberships; navigation uses `/workspaces/[slug]/...`.
- **Pitfall:** Always pass `slug` into actions; never authorize from `workspaceId` alone without membership check.

## Permission boundaries

Workspace permissions are **role-based** (see Auth section). Billing and delete workspace require **owner**. Invites and member management: **owner** or **admin**.

---

# Authentication & Authorization

## Authentication flow

```mermaid
flowchart TD
  A[Login / OAuth] --> B{2FA enabled?}
  B -->|yes| C[/verify-2fa OTP/]
  B -->|no| D[Session cookie]
  C --> D
  D --> E{Platform admin invite pending?}
  E -->|yes| F[/platform-onboarding/]
  E -->|no| G{Has workspace?}
  G -->|no| H[/onboarding/]
  G -->|yes| I[/workspaces/]
```

**Email/password:** `signInWithEmailAction` → Supabase Auth.  
**OAuth:** `/api/auth/callback` exchanges code, then `resolvePostAuthDestination`.  
**2FA:** OTP stored hashed in `otp_codes`; verified via API routes (rate-limited).

**Why Resend for email:** Supabase built-in email is intentionally not used (project rule).

## User lifecycle

| State | Detection | UX |
|-------|-----------|-----|
| Active | `profiles.deleted_at IS NULL`, not banned | Normal access |
| Banned | `is_banned` | `/banned` |
| Soft-deleted | `deleted_at` set | `/deleted` |
| Platform admin | `platform_admins` row | Routed to `/admin` or onboarding |
| Pending workspace | No membership | `/onboarding` |

Admin can ban, soft-delete, restore, hard-delete users via RPCs + audit log.

## Platform roles

| Role | Intent |
|------|--------|
| `super_admin` | Full platform control, plan delete, billing settings, platform admin CRUD |
| `platform_admin` | Operate users/workspaces/billing/promo; cannot manage other platform admins |
| `platform_viewer` | Read-only across admin surfaces |

Defined in `src/lib/rbac/platform/`. Nav items filtered by `requiredCapability` in `src/components/layout/config.ts`.

## Workspace roles

| Role | Typical user |
|------|--------------|
| `owner` | Founder / billing owner |
| `admin` | Team lead |
| `member` | Contributor (read/participate only) |

## Permission model

**Workspace permissions** (`src/lib/rbac/permissions.ts`):

| Permission | owner | admin | member |
|------------|:-----:|:-----:|:------:|
| `workspace:delete` | ✓ | | |
| `workspace:update` | ✓ | ✓ | |
| `workspace:manageBilling` | ✓ | | |
| `member:invite` | ✓ | ✓ | |
| `member:remove` | ✓ | ✓ | |
| `member:updateRole` | ✓ | ✓ | |
| `archived:delete` | ✓ | | |

**Capabilities** (`src/lib/rbac/capabilities.ts`) map roles to UI flags: `inviteMembers`, `manageBilling`, etc.

**Server enforcement:** `requirePermission()` in actions. **Client:** `hasPermission()` for UI only — never authoritative.

## Access control rules

1. Every server action starts with `createRequestContext()` (or admin context).
2. Workspace-scoped actions require `slug` and use `membership.role`.
3. RLS is the last line of defense for direct client queries (should not occur — use service layer).
4. Service-role client only in webhooks and privileged server paths.
5. Platform admin RPCs call `admin_write_audit_log`.

**Common pitfalls:**

- Checking role strings manually (`role === "owner"`) — use RBAC API.
- Using Supabase `User` in UI — use `AppUser` via `useAuth()`.
- Rendering billing buttons before `loading` is false.
- Duplicating auth guards outside `(protected)/layout.tsx`.

---

# Admin Platform

Access: `/admin` (localized paths). Gate: `platform_admins` + `profiles` linkage.

## User management

| Capability | Workflow | Permission |
|------------|----------|------------|
| List/search users | Paginated table, filters | `user:read` |
| User detail | Profile, workspaces, subscription summary | `user:read` |
| Ban/unban | Moderation with optional reason | `user:ban` |
| Soft delete / restore | Retention-friendly removal | `user:delete` / restore |
| Hard delete | Permanent purge via `purge_user_data` | `user:delete` (super_admin operations) |

**Business purpose:** Support, abuse response, GDPR-style deletion requests.

**Where:** `src/modules/admin/`, pages `admin/users`, RPCs `functions/admin_users.sql`.

## Tenant (workspace) management

| Capability | Workflow | Permission |
|------------|----------|------------|
| List/search workspaces | Admin table | `workspace:read` |
| Ban/unban workspace | Suspend tenant | `workspace:ban` |
| Delete workspace | Hard purge `purge_workspace` | `workspace:delete` (super_admin) |
| Manage members | Add/remove/change roles without invite | `workspace:manageMembers` |
| Transfer ownership | Change owner role | `workspace:transferOwnership` (super_admin) |

## Billing administration

| Capability | Workflow | Permission |
|------------|----------|------------|
| Subscription list | Filter by status | `billing:read` |
| Cancel/reactivate | Override subscription state | `billing:update` (super_admin for some ops) |
| Plans CRUD | Catalog + Stripe sync fields | `plan:read` / `plan:update` / `plan:delete` |
| Billing settings | Yearly discount % | `settings:manage` |
| Enterprise | Custom prices + entitlement overrides | `enterprise:manage` |

## Feature management

| Area | Admin UI |
|------|----------|
| Promo codes | Create, deactivate, Stripe coupon linkage |
| Referrals | Conversion tracking tied to promo owners |
| Project locales | Enable/disable languages (`project_locales`) |
| Legal | Per-locale Terms/Privacy editor |

There is no generic "feature flag" system in DB — plan `features` JSON drives entitlements display.

## Operational controls

| Control | Purpose |
|---------|---------|
| Audit logs | Immutable record of admin RPC actions |
| Usage admin | Platform-wide usage summary + event log |
| Platform admins | Invite lifecycle, role changes, disable/remove |

**Workflow example — invite platform admin:**

1. Super admin sends invite → email via Resend.
2. Recipient accepts at `/invite/accept?type=platform`.
3. Row in `platform_admins`; audit log written.

---

# Workspace Features

## Teams

Workspaces act as teams. No nested teams/departments in schema.

## Members

| Journey | Steps |
|---------|-------|
| Invite | Owner/admin enters email + role → `invite_member` RPC → email |
| Accept | Token link → `accept_invite` → membership created |
| Manage | Members page: change role, remove, revoke/resend invites |

**Where:** `src/modules/workspace/invites/`, `workspaces/[slug]/members`.

## Roles

See workspace RBAC. Owner cannot be removed without transfer. `canEditMemberRole` prevents privilege escalation in UI.

## Settings

| Tab / route | Feature |
|-------------|---------|
| General | Rename workspace |
| Profile | User profile (within workspace settings shell) |
| Danger zone | Delete workspace (owner) |
| Billing/* | Redirects to canonical `/billing/*` routes |

Config: `src/modules/settings/settings-tabs.config.ts`.

## Billing (workspace)

See [Billing & Subscriptions](#billing--subscriptions). Owner-only `manageBilling`.

## Usage

Workspace usage page compares **metered metrics** vs **plan limits** (`limits` JSON on plan). Tracking via `track_usage` RPC / `usage.actions.ts`.

## Content & resources

| Area | Status |
|------|--------|
| Dashboard | Analytics charts (Recharts); placeholder empty states |
| Projects | **Placeholder** — empty state only |
| Resources | Not implemented |

---

# Billing & Subscriptions

Focus: **business behavior**.

## Subscription model

- **One active subscription per workspace** (DB constraint).
- Tied to a **plan** row and Stripe subscription/customer IDs.
- Status enum: `active`, `trialing`, `past_due`, `canceled`, `incomplete`, `upgrade_pending`, `expired`, `unpaid`.

## Plans

Seeded: **Starter** ($29/mo), **Pro** ($39/mo), **Enterprise** (custom/contact sales).

Plans carry:

- `features` JSON — marketing/entitlement display.
- `limits` JSON — usage caps (`max_seats`, `max_projects`, etc.; `-1` = unlimited).
- `billing_model` enum — seat_based, usage_based, credit_based, tier_based (extensible).

## Usage tracking

- **Aggregates:** `usage` table per metric + billing period.
- **Events:** `usage_events` append-only log.
- Business rule: exceeding limits should be checked before gated operations (`checkUsageLimitAction`).

## Limits

Enforced in service layer against plan `limits` and enterprise `entitlement_overrides` when present.

## Upgrades

- Immediate with proration preview (`previewUpgradeProrationAction`).
- May enter `upgrade_pending` while invoice completes.
- Webhook handlers sync final state.

## Downgrades

- Typically scheduled at period end (`scheduled_plan_id`, `scheduled_change_at`).
- User sees pending change in UI banners.

## Trials

Supported via Stripe `trialing` status; length configured at checkout/Stripe product level.

## Customer billing lifecycle

```mermaid
stateDiagram-v2
  [*] --> NoSubscription: New workspace
  NoSubscription --> Checkout: Owner selects plan
  Checkout --> Trialing: Trial configured
  Checkout --> Active: Payment success
  Trialing --> Active: Trial ends / paid
  Active --> PastDue: Payment failed
  PastDue --> Active: Retry success
  PastDue --> Canceled: Grace expired
  Active --> Canceled: User cancels
  Canceled --> Active: Resume before period end
  Active --> UpgradePending: Upgrade in flight
  UpgradePending --> Active: invoice.paid
```

**Promo codes:** Validated at checkout; redemption recorded; Stripe coupon applied.

**Enterprise:** Admin assigns custom monthly/yearly prices; overrides limits/features JSON.

**Portal:** `createBillingPortalSessionAction` for self-serve Stripe Customer Portal.

---

# Internationalization

## Localization architecture

- **Library:** next-intl v4.
- **Messages:** `src/messages/{locale}.json` (namespaces: common, auth, billing, email, admin, …).
- **Routing:** `i18n/routing.ts` — `localePrefix: "as-needed"` (default `en` unprefixed).
- **Navigation:** Always `@/i18n/navigation` (wraps Next.js navigation with locale + pathnames).

## Supported locales

| Code | In routing | In seeds |
|------|------------|----------|
| `en` | ✓ (default) | ✓ |
| `tr` | ✓ | ✓ |
| `ru` | ✓ | ✓ |
| `de` | ✓ | ✓ |

`project_locales` table is admin-manageable for enabling locales in product config.

## Translation workflow

1. Add keys to `src/messages/en.json`.
2. Mirror in `tr`, `ru`, `de`.
3. Use `useTranslations("namespace")` (client) or `getTranslations` (server).
4. **No hardcoded user-visible strings** (project rule).

## Adding a new language

Follow `.claude/skills/new-locale/SKILL.md`: routing, messages, emails, `project_locales` seed/migration, pathname map in `i18n/routing.ts`.

## Locale routing

Localized slugs example: `/login` → `/giris-yap` (tr). Proxy maps localized ↔ canonical paths for auth redirects.

## Best practices

- Add new routes to `i18n/routing.ts` pathnames.
- Email templates pull from `email` namespace per locale.
- Legal pages read DB content by `locale` query param / route segment.

---

# AI & Agent System

## Product AI features

**None implemented.** No LLM SDKs, chat APIs, or agent runtime in `src/`.

## Cursor / Claude dev tooling (`.claude/skills/`)

This is **developer acceleration**, not end-user AI.

| Skill | Purpose |
|-------|---------|
| `new-module` | Scaffold repository/service/actions/tests |
| `new-component` | UI patterns, CVA, server vs client |
| `db-migration` | Schema-first SQL conventions |
| `new-locale` | Language onboarding |
| `service-provider` | Swap BaaS provider |
| `code-reviewer` | Enforce CLAUDE.md rules |

## Workflows

Use skills when performing matching tasks — they encode templates and anti-patterns.

## Extension points

To add product AI:

1. New module `src/modules/ai/` with standard layers.
2. API route or server action with rate limits (`src/lib/rate-limit/`).
3. Store conversations in new schema module (follow `db-migration` skill).
4. Never bypass `createRequestContext()` for workspace-scoped tools.

---

# Database

Canonical source: `supabase/migrations/schema/`. Apply order: see `schema/README.md`.

## ERD (conceptual)

```mermaid
erDiagram
  profiles ||--o{ memberships : has
  workspaces ||--o{ memberships : has
  workspaces ||--o| subscriptions : has
  plans ||--o{ subscriptions : defines
  workspaces ||--o{ invites : receives
  workspaces ||--o| enterprise_subscriptions : may_have
  profiles ||--o| platform_admins : may_be
  promo_codes ||--o{ promo_code_redemptions : redeemed
  workspaces ||--o{ usage : tracks
  subscriptions ||--o{ usage : scopes
```

## Tables reference

### profiles

| Aspect | Detail |
|--------|--------|
| **Purpose** | App user profile mirror of auth user |
| **Key fields** | `id`, `email`, `full_name`, `two_factor_enabled`, `is_banned`, `deleted_at` |
| **Relationships** | PK = `auth.users.id` |
| **Tenant boundary** | Global user — not workspace-scoped |
| **Ownership** | User owns row; admins mutate via RPC |

### workspaces

| Aspect | Detail |
|--------|--------|
| **Purpose** | Tenant container |
| **Key fields** | `slug` (unique), `name`, `is_banned`, `created_by` |
| **Relationships** | → profiles; ← memberships, subscriptions, invites |
| **Tenant boundary** | Root tenant entity |
| **Customization** | Extend via new columns + RLS policies in `tables/core.sql` |

### memberships

| Aspect | Detail |
|--------|--------|
| **Purpose** | User-workspace-role junction |
| **Key fields** | `user_id`, `workspace_id`, `role` |
| **Relationships** | → profiles, workspaces |
| **Tenant boundary** | Scoped by `workspace_id` |
| **Business meaning** | RBAC source of truth |

### invites

| Aspect | Detail |
|--------|--------|
| **Purpose** | Pending workspace invitations |
| **Key fields** | `token`, `email`, `role`, `status`, `expires_at` |
| **Relationships** | → workspaces |
| **Lifecycle** | pending → accepted/expired/revoked |

### plans

| Aspect | Detail |
|--------|--------|
| **Purpose** | Sellable product definitions |
| **Key fields** | `slug`, `price_amount`, `features`, `limits`, `stripe_*` |
| **Relationships** | ← subscriptions |
| **Tenant boundary** | Global catalog |
| **Customization** | Admin CRUD + `npm run sync:plans` |

### subscriptions

| Aspect | Detail |
|--------|--------|
| **Purpose** | Workspace billing state |
| **Key fields** | `status`, `stripe_subscription_id`, `stripe_customer_id`, scheduling columns |
| **Relationships** | → workspaces, plans |
| **Tenant boundary** | One per workspace (active) |

### usage / usage_events

| Aspect | Detail |
|--------|--------|
| **Purpose** | Metering aggregates + audit trail |
| **Key fields** | `metric`, `quantity`, `period_*`, `event_id` |
| **Relationships** | → workspaces, subscriptions |
| **RPC** | `track_usage` |

### billing_settings

| Aspect | Detail |
|--------|--------|
| **Purpose** | Platform-wide billing config (singleton `id=platform`) |
| **Key fields** | `yearly_discount_percentage` |

### stripe_events

| Aspect | Detail |
|--------|--------|
| **Purpose** | Webhook idempotency |
| **Access** | Service role only (RLS deny-all) |

### platform_admins / platform_admin_invites

| Aspect | Detail |
|--------|--------|
| **Purpose** | Admin console access control |
| **Key fields** | `role`, `disabled_at`, invite `token_hash` |

### admin_audit_logs

| Aspect | Detail |
|--------|--------|
| **Purpose** | Compliance trail for admin RPCs |
| **Immutability** | Insert-only via `admin_write_audit_log` |

### promo_codes / promo_code_redemptions / referrals

| Aspect | Detail |
|--------|--------|
| **Purpose** | Discounts + influencer/referral attribution |
| **Stripe** | `stripe_coupon_id` on promo_codes |

### enterprise_subscriptions

| Aspect | Detail |
|--------|--------|
| **Purpose** | 1:1 custom deal per workspace |
| **Key fields** | Custom prices, `entitlement_overrides` JSON |

### otp_codes / password_reset_tokens / password_history

| Aspect | Detail |
|--------|--------|
| **Purpose** | Security aux tables (service-role access) |
| **Pitfall** | Never expose to browser client directly |

### legal_documents / project_locales

| Aspect | Detail |
|--------|--------|
| **Purpose** | Compliance content + enabled languages |

---

# APIs & Actions

Prefer **server actions** over API routes unless browser/session constraints require HTTP endpoints.

## API routes

| Endpoint | Method | Purpose | Auth |
|----------|--------|---------|------|
| `/api/auth/callback` | GET | OAuth session exchange | Public |
| `/api/auth/forgot-password` | POST | Trigger reset email | Public (rate limit) |
| `/api/auth/reset-password` | POST | Complete reset | Token |
| `/api/2fa/send-otp` | POST | Send 2FA email | Session / flow |
| `/api/2fa/verify-otp` | POST | Enable/disable 2FA | Session |
| `/api/2fa/verify-login-otp` | POST | Login step-up | Pre-auth |
| `/api/billing/subscription` | GET | Poll subscription status | Session |
| `/api/stripe/webhook` | POST | Stripe events | Stripe signature |

**Security:** Webhook verifies `STRIPE_WEBHOOK_SECRET`. Auth routes use rate limiting where implemented.

## Server actions catalog

### Auth (`auth.actions.ts`)

| Action | Purpose |
|--------|---------|
| `signInWithEmailAction` | Email login (+ 2FA branch) |
| `signUpWithEmailAction` | Registration + profile bootstrap |
| `completeOnboardingAction` | Create first workspace |
| `completePlatformOnboardingAction` | Platform admin profile |
| `updateProfileAction` | Name/avatar updates |
| `ensureAuthProfileAction` | Profile row guarantee |
| `getProfileStatusAction` | Routing helper |
| `checkIsPlatformAdminAction` | Admin detection |

### Workspace (`workspace.action.ts`, `invites.actions.ts`)

| Action | Purpose |
|--------|---------|
| `checkHasWorkspaceAction` | Onboarding gate |
| `updateWorkspaceNameAction` | Rename |
| `deleteWorkspaceAction` | Owner delete |
| `getMembersAction` / `updateMemberRoleAction` / `removeMemberAction` | Membership CRUD |
| `inviteMemberAction` / `revokeInviteAction` / `acceptInviteAction` | Invite lifecycle |

### Billing (`billing.actions.ts`)

| Action | Purpose |
|--------|---------|
| `createCheckoutSessionAction` | New subscription |
| `upgradeSubscriptionAction` / `downgradeSubscriptionAction` | Plan changes |
| `cancelSubscriptionAction` / `resumeSubscriptionAction` | Lifecycle |
| `listPaymentMethodsAction` / `setDefaultPaymentMethodAction` | Payment methods |
| `listWorkspaceInvoicesAction` | Billing history |
| `createBillingPortalSessionAction` | Stripe portal |
| `validatePromoCodeAction` | Checkout discount |

### Usage (`usage.actions.ts`)

| Action | Purpose |
|--------|---------|
| `trackUsageAction` | Record usage event |
| `checkUsageLimitAction` | Gate operations |
| `getWorkspaceUsageAction` | Dashboard data |

### Admin (`admin.actions.ts`)

Full platform CRUD: users, workspaces, plans, promo, referrals, billing overrides, audit logs — each gated by `createAdminContextWithPermission`.

### Platform admins (`platform-admins.actions.ts`)

Invite accept/revoke, role updates, enable/disable/remove admins.

### Enterprise, legal, promo, otp, password-reset

See module files for admin enterprise assignment, legal upsert, promo validation, 2FA status, password reset completion.

**Usage example (pattern):**

```typescript
"use server";
import { createRequestContext } from "@lib/server/context";
import { requirePermission } from "@lib/server/guard";
import { inviteMember } from "@modules/workspace/invites/invites.service";

export async function inviteMemberAction(slug: string, input: InviteInput) {
  const { db, membership } = await createRequestContext(slug);
  requirePermission(membership.role, "member:invite");
  return inviteMember(db, membership.workspace.id, input);
}
```

---

# Components Library

## Taxonomy

| Directory | Purpose |
|-----------|---------|
| `components/ui/` | Primitives (shadcn/radix): Button, Dialog, Input, Table, … |
| `components/features/` | Domain UI: admin tables, billing forms, settings |
| `components/layout/` | Shells: admin sidebar, workspace sidebar |
| `components/landing/` | Marketing page sections |
| `components/analytics/` | Recharts wrappers (MetricCard, LineChart, …) |
| `components/pricing/` | Plan cards, marketing/settings grids |
| `components/shared/` | Cross-feature: invites, avatar menu |

## UI primitives (`components/ui/`)

| Component | Purpose | Key patterns |
|-----------|---------|--------------|
| `Button` | Actions | CVA variants: default, destructive, outline, ghost |
| `Dialog` | Modals | Composition: `dialog-primitives`, `dialog-body` |
| `Input`, `PasswordInput`, `CurrencyInput` | Forms | Paired with `FormField` |
| `DataTable` | Admin lists | Sorting/filtering via feature wrappers |
| `Card`, `PageHeader`, `PageContainer` | Layout rhythm | Consistent spacing tokens |
| `Tabs` | Settings/admin sections | |
| `SubscriptionStatusCard` | Billing status display | |

**Conventions:** `cn()` for class merge, Lucide icons, no inline styles, max **120 lines** per file (split if larger). See `.claude/skills/new-component/SKILL.md`.

## Analytics components (`components/analytics/`)

| Export | Purpose |
|--------|---------|
| `MetricCard` | KPI with trend |
| `LineChart`, `AreaChart`, `BarChart` | Time series |
| `DonutChart`, `PieChart` | Composition |
| `UsageChart` | Metering visualization |
| `ChartPanel`, `SparklineChart` | Dashboard building blocks |

**Dependencies:** Recharts, shared types in `analytics/_shared/types.ts`.

## Feature components

Built per domain under `components/features/{admin,settings,billing,...}`. Prefer container/presenter split and hooks in `src/modules/*/hooks/`.

**Pitfall:** Fetching in client `useEffect` — use server loaders + React Query mutations.

---

# Configuration Reference

## Environment variables

| Variable | Impact | Required |
|----------|--------|----------|
| `NEXT_PUBLIC_APP_URL` | Checkout redirects, email links, metadata | Yes |
| `SERVICE_PROVIDER` | BaaS selection (`supabase` only implemented) | No (default supabase) |
| `NEXT_PUBLIC_SUPABASE_URL` | All DB/auth | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser + RSC anon client | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Webhooks, OTP, reset tokens | Yes |
| `STRIPE_SECRET_KEY` | Server Stripe SDK | Yes |
| `STRIPE_WEBHOOK_SECRET` | Webhook verification | Yes |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe.js | Yes |
| `RESEND_API_KEY` | Email delivery | Yes |
| `RESEND_FROM_EMAIL` | Sender address | Yes (not in .env.example) |
| `DATABASE_URL` | `npm run db:migrate` | Dev/setup |
| `NEXT_PUBLIC_CONTACT_SALES_URL` | Enterprise CTA on pricing | Optional |
| `NEXT_PUBLIC_APP_NAME` | Email branding | Optional |

## Feature flags

No centralized feature-flag service. Use:

- Plan `features` / `limits` JSON
- `enterprise_subscriptions.entitlement_overrides`

## Build configuration

| Script | Purpose |
|--------|---------|
| `npm run build` | Production build |
| `npm run analyze` | Bundle analyzer (`ANALYZE=true`) |
| `npm run sync:plans` | Push plan rows to Stripe |

**Path aliases** (tsconfig): `@lib/*`, `@modules/*`, `@services/*`, `@components/*`, `@/*`.

## Runtime configuration

- **Theme:** `next-themes` (class on `html`)
- **i18n:** `i18n/routing.ts` locales and pathnames
- **Proxy:** `src/proxy.ts` replaces `middleware.ts` in Next.js 16

---

# Integrations

## Authentication providers

| Provider | Status |
|----------|--------|
| Supabase Auth (email, OAuth) | Implemented |
| Firebase/PocketBase/Appwrite | Registry stubs only |

**Customize:** Add OAuth providers in Supabase Dashboard; callback `src/app/api/auth/callback/route.ts`.

## Billing (Stripe)

- Checkout Sessions for initial subscribe
- Subscriptions API for upgrades/downgrades
- Customer Portal
- Webhooks: checkout, invoice, subscription, payment_method, customer events
- **Setup:** Run `sync:plans` after DB seed; configure webhook URL + secrets

## Email (Resend)

All transactional: invites, 2FA OTP, password reset, verification, password changed.

**Pitfall:** Do not enable Supabase email templates for app flows.

## AI providers

Not integrated.

## Storage

`IStorageService` interface exists; Supabase storage implementation under `src/services/supabase/`. Used where avatar/upload features wire in — extend via service provider skill.

---

# Customization Guide

## Branding

- App name: `NEXT_PUBLIC_APP_NAME`
- Logo: `src/components/ui/logo.tsx`
- Landing: `src/components/landing/`
- Fonts: `src/app/layout.tsx`

## Themes

- `next-themes` + CSS variables in `globals.css` / design tokens `src/design-system/tokens/`
- Preview: `/theme-check-page`

## Navigation

- Workspace sidebar: `src/modules/navigation/sidebar.config.ts`
- Admin sidebar: `src/components/layout/config.ts`
- Add routes to `i18n/routing.ts` first

## Permissions

- Workspace: extend `src/lib/rbac/permissions.ts` + capabilities + guard usage
- Platform: extend `src/lib/rbac/platform/permissions.ts` + admin nav capabilities

## Billing

1. Edit seeds `supabase/migrations/schema/seeds/plans.sql` (new environment)
2. Admin UI `/admin/plans` (runtime)
3. `npm run sync:plans` for Stripe
4. Adjust webhook handlers in `src/modules/billing/webhook/` for new events

## Workspaces

- Creation rules: `functions/workspace.sql`
- Onboarding UI: `src/app/[locale]/onboarding/`

## New modules

1. Read `.claude/skills/new-module/SKILL.md`
2. Scaffold `src/modules/[name]/` with repository, service, actions, types, schema, hooks, tests
3. Add pages under appropriate route group
4. Add messages to all locale JSON files

## New pages

1. Add pathname to `i18n/routing.ts`
2. Create under `src/app/[locale]/...`
3. Use server components by default; loaders in `module/server/`

## New features

Always: schema (if persisted) → module layers → UI → tests (`npm run test`) → code reviewer skill.

---

# Developer Guide

## Coding patterns

Extracted from `CLAUDE.md` — **authoritative rules**:

### Architecture

- Server actions/API routes **must** call `createRequestContext()`.
- **RBAC on server only**; client checks are UI-only.
- **Never** import `@supabase/*` outside `src/services/`.
- Business logic in **services**; repositories are query-only.
- Actions → services → repositories (never skip layers).

### Auth

- Use `AuthProvider` + `useAuth()`; gate on `loading`.
- `AppUser` in UI; `AuthUser` on server.
- Do not duplicate guards from `(protected)/layout.tsx`.

### Frontend

- Default server components; `"use client"` only when needed.
- Navigation: `@/i18n/navigation`
- Toasts: `@lib/toast`
- All strings via next-intl
- Component files ≤ 120 lines

### Data

- Import factories from `@services/server`, `@services/index`, `@services/browser`.
- Zod schemas in `module/schema/`; reuse `src/lib/schemas/common.ts`.

### Testing

Three tiers — see `CLAUDE.md` §10 and `.claude/skills/testing-decisions/SKILL.md`:

| Tier | Location | Command |
|------|----------|---------|
| Unit | `src/**/__tests__/` | `npm run test` |
| Integration | `integration/` | `npm run test:integration` |
| E2E | `e2e/` | `npm run test:e2e:pr` (PR gate) or `npm run test:e2e` |

- Unit: mock repositories; never real DB in Jest unit tests.
- Integration: RLS, RPC, webhook idempotency against real Supabase when env vars are set.
- E2E: Playwright with validation personas (`npm run seed:validation-personas`).
- Use risk-based validation levels (0–4) — do not run the full suite for every small change.

### Forbidden anti-patterns

- Direct Supabase in components/actions
- Client-side authorization
- Hardcoded role strings
- `useEffect` data fetching in components
- `next/navigation` instead of i18n navigation
- Supabase built-in email
- API routes when server actions suffice
- Modifying existing schema files in place for new changes (add new schema modules per db-migration skill)
- Shipping without tests

## Repository standards

- kebab-case files; PascalCase component exports
- Path aliases only (no `../../` except same folder)
- Prettier: double quotes, semicolons, printWidth 100
- No code comments except SQL migrations

## Skills workflow

| Task | Skill |
|------|-------|
| Feature workflow (start here) | `feature-development` |
| Test level & commands | `testing-decisions` |
| Safe refactor | `safe-refactoring` |
| New feature module | `new-module` |
| New UI | `new-component` |
| DB change | `db-migration` |
| New language | `new-locale` |
| Provider swap | `service-provider` |
| Pre-merge review | `code-reviewer` |

---

# Operations Guide

## Deployment

1. Apply schema to production Supabase (SQL Editor or `db:migrate` with prod `DATABASE_URL`).
2. Configure Vercel env vars (mirror `.env.local`).
3. Deploy Next.js app.
4. Stripe webhook → production URL `/api/stripe/webhook`.
5. Bootstrap super admin + `sync:plans`.

## Monitoring

- **Vercel:** build/runtime logs
- **Supabase:** DB logs, auth logs
- **Stripe:** webhook delivery dashboard

No built-in APM — add Sentry/Datadog as needed.

## Maintenance

| Task | How |
|------|-----|
| Expired invites | Call `cleanup_expired_invites` RPC (schedule externally) |
| Plan price changes | Admin plans + `sync:plans` |
| Rotate secrets | Update env + Stripe/Resend dashboards |

## Troubleshooting

| Symptom | Check |
|---------|-------|
| 403 on workspace | Membership + `is_banned` |
| Webhook not updating subscription | `stripe_events` table, signature secret, handler logs |
| Email not sent | `RESEND_API_KEY`, `RESEND_FROM_EMAIL` domain verification |
| Redirect loop | `proxy.ts` public route list vs actual routes |
| RLS denial | Query running as wrong role; service-role needed? |

## Backups

Use Supabase project backups (PITR on paid tiers). No application-level backup code.

## Production readiness checklist

- [ ] All env vars set
- [ ] RLS enabled on all tables
- [ ] Stripe webhooks live + idempotency table
- [ ] Resend domain verified
- [ ] `SUPER_ADMIN_EMAIL` set and `npm run bootstrap:super-admin` completed
- [ ] Plans synced to Stripe
- [ ] Legal documents populated per locale
- [ ] Rate limits reviewed on public API routes

---

# Glossary

| Term | Definition |
|------|------------|
| **Workspace** | Tenant organization; unit of billing and membership |
| **Slug** | URL-safe unique workspace identifier |
| **Membership** | Link between user and workspace with role |
| **Platform admin** | Operator with access to `/admin` console |
| **RLS** | Row Level Security — Postgres policies per table |
| **RPC** | Remote Procedure Call — Postgres function invoked via Supabase |
| **Service role** | Supabase key bypassing RLS for trusted server code |
| **Plan** | Product SKU with pricing, features, limits |
| **Subscription** | Workspace's active Stripe-linked contract |
| **Enterprise subscription** | Custom deal overriding standard plans |
| **Capability** | UI-friendly projection of permissions |
| **Promo code** | Discount instrument with optional Stripe coupon |
| **Referral** | Attribution record when promo has an owner |
| **Usage event** | Single metered action; aggregated into `usage` |
| **Grace period** | Time after failed payment before hard cancel |
| **Scheduled change** | Downgrade/plan change at period end |
| **Idempotency** | `stripe_events` prevents duplicate webhook processing |
| **Canonical path** | Internal English route key used by proxy/i18n |
| **Server action** | Next.js `"use server"` RPC from client |
| **Request context** | `{ db, user, membership? }` from `createRequestContext` |

---

# Audit Notes

Issues and clarifications discovered during this audit:

| Finding | Severity | Recommendation |
|---------|----------|----------------|
| `src/modules/auth-security/`, `auth-tokens/` empty | Low | Remove or implement; confusing for onboarding |
| `projects` route is placeholder only | Info | Document as extension point |
| Root `README.md` is create-next-app boilerplate | Medium | Replace with link to `docs/` |
| `PUBLIC_ROUTES` includes `/pricing`, `/about` but no pages | Low | Remove stale entries or add pages |
| `.env.example` has `RESEND_FROM_DOMAIN`; code uses `RESEND_FROM_EMAIL` | Medium | Align example env file |
| No `middleware.ts` — uses `src/proxy.ts` | Info | Document for Next.js 16 adopters |
| `SERVICE_PROVIDER` alternatives not implemented | Info | Only Supabase is production-ready |
| Duplicate `validatePromoCodeAction` in billing and promo modules | Low | Consolidate naming/import paths |
| Some modules use `@lib/app-error` vs `@lib/server/errors` | Low | Migrate to unified `AppError` |
| No background job runner | Info | Use Supabase cron / Vercel cron for cleanups |
| No in-product AI | Info | `.claude/skills` are dev-only |

---

*End of platform documentation. For machine-readable developer rules, see [CLAUDE.md](../CLAUDE.md).*
