# Migration Conventions Reference

> **Deprecated.** This project no longer uses timestamp-named files under `supabase/migrations/`.
> Use the schema-first workflow in `SKILL.md` and `schema_conventions.md` instead.
> The `new_migration.py` script exits with an error if invoked.

## Filename Format (legacy — do not use for new work)

```
YYYYMMDDHHMMSS_description.sql
```

- `YYYY` — 4-digit year
- `MM` — 2-digit month
- `DD` — 2-digit day
- `HH` — 2-digit hour (24h, UTC)
- `MM` — 2-digit minute
- `SS` — 2-digit second

The script `new_migration.py` generates this automatically with collision avoidance.

**Manual collision avoidance:** If you need multiple files with the same logical timestamp, increment the seconds:
```
20260503120000_add_notifications.sql
20260503120001_add_notifications_rls.sql
20260503120002_add_notifications_rpc.sql
```

---

## Section Header Format — Exact Style

```sql
-- ==========================================
-- SECTION NAME
-- ==========================================
```

The header line uses exactly 42 `=` characters on each side. Copy from existing migrations, don't eyeball it.

Top comment block format:
```sql
-- ==========================================
-- TABLE NAME OR FEATURE IN CAPS
-- One or two sentences: what this migration does and WHY it's needed.
-- ==========================================
```

---

## Column Type Conventions

| Use case | Type |
|---|---|
| Primary key | `uuid DEFAULT gen_random_uuid() NOT NULL` |
| Timestamp (created/updated) | `timestamp with time zone DEFAULT now() NOT NULL` |
| Optional timestamp (audit fields) | `timestamp with time zone` (nullable) |
| Short text | `text NOT NULL` (use CHECK constraint for max length if needed) |
| Long text | `text` |
| Boolean flag | `boolean NOT NULL DEFAULT false` |
| Integer counter | `integer NOT NULL DEFAULT 0` |
| JSON/JSONB data | `jsonb` (prefer over `json` for indexing) |
| Foreign key | `uuid NOT NULL REFERENCES public.table(id) ON DELETE CASCADE` |
| Nullable FK (audit) | `uuid REFERENCES public.profiles(id) ON DELETE SET NULL` |
| Enum value | `public.enum_name NOT NULL DEFAULT 'value'` |

**Note:** The initial migration uses both `timestamp with time zone` and `timestamp without time zone`. For new tables, always use `timestamp with time zone` for consistency.

---

## Annotated Gold Standard: 20240103000000_invites.sql (partial)

```sql
-- ==========================================
-- INVITES MIGRATION (production-grade)
-- Full invite lifecycle: pending → accepted | expired | revoked
-- Includes: audit fields, email enforcement, all RPCs, tight RLS,
--           role-cap enforcement, race-condition-safe accept flow.
-- ==========================================


-- ==========================================
-- ENUMS
-- ==========================================

CREATE TYPE public.invite_role   AS ENUM ('owner', 'admin', 'member');
CREATE TYPE public.invite_status AS ENUM ('pending', 'accepted', 'expired', 'revoked');


-- ==========================================
-- TABLE: invites
-- ==========================================

CREATE TABLE public.invites (
  id           uuid                      DEFAULT gen_random_uuid() NOT NULL,
  -- ↑ All tables use gen_random_uuid() for IDs
  email        text                      NOT NULL,
  role         public.invite_role        NOT NULL DEFAULT 'member',
  workspace_id    uuid                      NOT NULL,
  token        text                      NOT NULL,
  status       public.invite_status      NOT NULL DEFAULT 'pending',
  invited_by   uuid                      NOT NULL,

  -- Audit fields: nullable FKs for history preservation
  accepted_at  timestamp with time zone,
  accepted_by  uuid,
  revoked_at   timestamp with time zone,
  revoked_by   uuid,

  expires_at   timestamp with time zone  NOT NULL,
  created_at   timestamp with time zone  DEFAULT now() NOT NULL,
  updated_at   timestamp with time zone  DEFAULT now() NOT NULL,

  -- DB-level constraints (enforce invariants, not just app-level)
  CONSTRAINT invites_email_lowercase CHECK (email = lower(email)),
  CONSTRAINT invites_email_format CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);


-- ==========================================
-- PRIMARY KEY
-- ==========================================

ALTER TABLE public.invites ADD CONSTRAINT invites_pkey PRIMARY KEY (id);


-- ==========================================
-- UNIQUE CONSTRAINTS
-- ==========================================

ALTER TABLE public.invites ADD CONSTRAINT invites_token_key UNIQUE (token);


-- ==========================================
-- FOREIGN KEYS
-- ==========================================

ALTER TABLE public.invites
  ADD CONSTRAINT invites_workspace_id_fkey
  FOREIGN KEY (workspace_id) REFERENCES public.workspaces (id) ON DELETE CASCADE;
  -- ↑ workspace deleted → all its invites deleted

ALTER TABLE public.invites
  ADD CONSTRAINT invites_invited_by_fkey
  FOREIGN KEY (invited_by) REFERENCES public.profiles (id) ON DELETE CASCADE;
  -- ↑ user deleted → their sent invites deleted

ALTER TABLE public.invites
  ADD CONSTRAINT invites_accepted_by_fkey
  FOREIGN KEY (accepted_by) REFERENCES public.profiles (id) ON DELETE SET NULL;
  -- ↑ audit field: ON DELETE SET NULL preserves history


-- ==========================================
-- INDEXES
-- ==========================================

-- Descriptive comments on each index explain the access pattern it supports
CREATE UNIQUE INDEX idx_invites_token
  ON public.invites USING btree (token);
  -- ↑ token lookup is the hot path — unique index

CREATE INDEX idx_invites_workspace
  ON public.invites USING btree (workspace_id);
  -- ↑ workspace management screen lists all invites

CREATE INDEX idx_invites_email_workspace
  ON public.invites USING btree (email, workspace_id);
  -- ↑ duplicate-check before sending a new invite

-- Partial index — only active (non-terminal) invites matter for expiry checks
CREATE INDEX idx_invites_expires_at
  ON public.invites USING btree (expires_at)
  WHERE status = 'pending';
  -- ↑ partial index: only pending invites have relevant expiry


-- ==========================================
-- updated_at TRIGGER
-- ==========================================

-- set_updated_at() function already exists from initial migration — don't recreate it
CREATE TRIGGER set_invites_updated_at
  BEFORE UPDATE ON public.invites
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

## When to Use DB Enums vs CHECK Constraints

**Use a DB enum** when:
- The values are used as types in application code (e.g., `invite_role`, `invite_status`)
- There are 3+ possible values
- Values will be referenced by name in RPCs or policies
- You want psql to enforce valid values

**Use a CHECK constraint** when:
- The field has only 2-3 simple string values
- The values are not referenced in RPCs by name
- Adding an enum type would be overkill

```sql
-- Enum (preferred for domain types)
CREATE TYPE public.subscription_status AS ENUM ('active', 'past_due', 'canceled', 'trialing');

-- CHECK constraint (acceptable for simple flags)
ALTER TABLE public.workspaces
  ADD CONSTRAINT workspaces_plan_check CHECK (plan IN ('free', 'pro', 'enterprise'));
```

---

## Seed Data Convention

See `20240109000000_seed_plans.sql` for the pattern.

```sql
-- ==========================================
-- SEED PLANS
-- Initial plan data required for the application to function.
-- UUIDs are hardcoded for reproducibility across environments.
-- ==========================================

INSERT INTO public.plans (id, name, ...) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Free', ...),
  ('00000000-0000-0000-0000-000000000002', 'Pro', ...);
```

Use hardcoded UUIDs for seed data so the same IDs are available in every environment.

---

## The set_updated_at() Trigger Function

This function was created in `20240101000000_initial.sql`. It already exists in all environments.
**Do NOT recreate it.** Just reference it in new triggers:

```sql
CREATE TRIGGER set_{table}_updated_at
  BEFORE UPDATE ON public.{table}
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```
