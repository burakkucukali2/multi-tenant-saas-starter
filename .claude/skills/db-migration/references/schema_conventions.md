# Schema Conventions Reference

This project uses a schema-first architecture. All database objects live in
`supabase/migrations/schema/` and are edited directly. There are no timestamp-named
migration files.

---

## Folder Ownership Map

Each file owns exactly one domain. Never add objects to the wrong file.

| File | Owns |
|------|------|
| `enums/enums.sql` | All custom PostgreSQL ENUM types |
| `tables/core.sql` | `profiles`, `workspaces`, `memberships` |
| `tables/invites.sql` | `invites` |
| `tables/billing.sql` | Core billing tables |
| `tables/billing_v2.sql` | Billing v2 extensions |
| `tables/enterprise.sql` | Enterprise / custom contract tables |
| `tables/admin.sql` | `platform_admins`, `admin_audit_logs` |
| `tables/promo.sql` | `promo_codes`, `promo_code_redemptions`, `referrals` |
| `tables/auth_security.sql` | `otp_codes`, `legal_documents`, `project_locales` |
| `indexes/indexes.sql` | Core indexes |
| `indexes/enterprise_indexes.sql` | Enterprise indexes |
| `rls_policies/core.sql` | RLS for `profiles`, `workspaces`, `memberships` |
| `rls_policies/invites.sql` | RLS for `invites` |
| `rls_policies/billing.sql` | RLS for billing + promo + referral tables |
| `rls_policies/admin.sql` | RLS for `platform_admins`, `admin_audit_logs` |
| `rls_policies/auth_security.sql` | RLS for `otp_codes`, `legal_documents`, `project_locales` |
| `rls_policies/enterprise.sql` | RLS for enterprise tables |
| `functions/helpers.sql` | `set_updated_at`, `is_platform_admin`, `admin_write_audit_log` |
| `functions/workspace.sql` | `create_workspace`, `invite_member`, `delete_workspace` |
| `functions/invites.sql` | All invite RPCs |
| `functions/admin_users.sql` | All admin user-management RPCs |
| `functions/admin_platform_admins.sql` | Platform admin grant/revoke RPCs |
| `functions/admin_workspaces.sql` | All admin workspace-management RPCs |
| `functions/admin_subscriptions.sql` | All admin subscription RPCs + audit log RPC |
| `functions/billing.sql` | `track_usage`, promo RPCs, usage observability RPCs |
| `functions/admin_enterprise.sql` | Enterprise contract admin RPCs |
| `triggers/triggers.sql` | All `updated_at` triggers |
| `seeds/*.sql` | Seed data — one file per logical dataset |

---

## Section Header Style

Top-of-file headers use the wide style:

```sql
-- ==========================================
-- SECTION NAME
-- ==========================================
```

Within a file that contains multiple tables or functions, use the lighter divider:

```sql
-- ---------- table_name ----------
```

The 42-character `=` line is the project standard. Copy it from existing files exactly.

---

## Column Type Conventions

| Use case | Type |
|---|---|
| Primary key | `uuid DEFAULT gen_random_uuid() NOT NULL` |
| Required timestamp | `timestamp with time zone NOT NULL DEFAULT now()` |
| Optional audit timestamp | `timestamp with time zone` (nullable) |
| Boolean flag | `boolean NOT NULL DEFAULT false` |
| Integer counter | `integer NOT NULL DEFAULT 0` |
| JSON data | `jsonb` (never `json` — jsonb is indexable) |
| Required FK | `uuid NOT NULL REFERENCES public.<table>(id) ON DELETE CASCADE` |
| Nullable audit FK | `uuid REFERENCES public.profiles(id) ON DELETE SET NULL` |
| Enum column | `public.<enum_name> NOT NULL DEFAULT '<value>'` |
| Status / role text | Must use a CHECK constraint or enum — bare `text` is forbidden |

Always use `timestamp with time zone` for new tables. The early core tables used
`timestamp without time zone` in some columns; do not repeat that pattern.

---

## Annotated Gold Standard — `tables/invites.sql`

```sql
-- ---------- invites ----------

CREATE TABLE public.invites (
  id           uuid                      DEFAULT gen_random_uuid() NOT NULL,
  -- ↑ All tables use gen_random_uuid() for primary keys

  email        text                      NOT NULL,
  role         public.invite_role        NOT NULL DEFAULT 'member',
  -- ↑ Enum type — enforced at the DB level

  workspace_id uuid                      NOT NULL,
  token        text                      NOT NULL,
  status       public.invite_status      NOT NULL DEFAULT 'pending',
  invited_by   uuid                      NOT NULL,

  -- Audit fields: nullable FKs so the row survives actor deletion
  accepted_at  timestamp with time zone,
  accepted_by  uuid,
  revoked_at   timestamp with time zone,
  revoked_by   uuid,

  expires_at   timestamp with time zone  NOT NULL,
  created_at   timestamp with time zone  DEFAULT now() NOT NULL,
  updated_at   timestamp with time zone  DEFAULT now() NOT NULL,

  -- DB-level constraints enforce invariants beyond the application layer
  CONSTRAINT invites_email_lowercase CHECK (email = lower(email)),
  CONSTRAINT invites_email_format    CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

ALTER TABLE public.invites ADD CONSTRAINT invites_pkey    PRIMARY KEY (id);
ALTER TABLE public.invites ADD CONSTRAINT invites_token_key UNIQUE (token);

-- FK: workspace deleted → invite deleted
ALTER TABLE public.invites
  ADD CONSTRAINT invites_workspace_id_fkey
  FOREIGN KEY (workspace_id) REFERENCES public.workspaces (id) ON DELETE CASCADE;

-- FK: inviter deleted → invite deleted (sent by them)
ALTER TABLE public.invites
  ADD CONSTRAINT invites_invited_by_fkey
  FOREIGN KEY (invited_by) REFERENCES public.profiles (id) ON DELETE CASCADE;

-- FK: audit field — ON DELETE SET NULL preserves history
ALTER TABLE public.invites
  ADD CONSTRAINT invites_accepted_by_fkey
  FOREIGN KEY (accepted_by) REFERENCES public.profiles (id) ON DELETE SET NULL;

ALTER TABLE public.invites
  ADD CONSTRAINT invites_revoked_by_fkey
  FOREIGN KEY (revoked_by) REFERENCES public.profiles (id) ON DELETE SET NULL;
```

Corresponding entries in `indexes/indexes.sql`:

```sql
-- ---------- invites ----------

CREATE UNIQUE INDEX idx_invites_token
  ON public.invites USING btree (token);
  -- hot path in accept flow

CREATE INDEX idx_invites_workspace
  ON public.invites USING btree (workspace_id);
  -- workspace management screen lists all invites

CREATE INDEX idx_invites_email_workspace
  ON public.invites USING btree (email, workspace_id);
  -- duplicate-check before sending a new invite

-- Partial index: only pending invites have relevant expiry
CREATE INDEX idx_invites_expires_at
  ON public.invites USING btree (expires_at)
  WHERE (status = 'pending');

-- DB-level guard: one pending invite per (email, workspace) at a time
CREATE UNIQUE INDEX idx_invites_pending_unique
  ON public.invites (email, workspace_id)
  WHERE (status = 'pending');
```

Corresponding entry in `triggers/triggers.sql`:

```sql
-- set_updated_at() is defined in functions/helpers.sql — do not recreate it
CREATE TRIGGER invites_set_updated_at
  BEFORE UPDATE ON public.invites
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
```

---

## Adding a Column to an Existing Table

Add `ALTER TABLE … ADD COLUMN IF NOT EXISTS` at the bottom of the table's owning file,
after all existing definitions for that table. The `IF NOT EXISTS` guard makes the statement
safe to re-run.

```sql
-- Added: two_factor_enabled flag for email OTP support
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS two_factor_enabled boolean NOT NULL DEFAULT false;
```

Do **not** modify the original `CREATE TABLE` block — that would break the idempotency of
fresh-database setup if the column addition were ever applied independently.

---

## Enums vs CHECK Constraints

**Use a DB enum when:**
- The values represent a domain type used in application code (e.g. `invite_role`, `subscription_status`)
- Three or more possible values exist
- The values are referenced by name in RPCs or RLS policies
- PostgreSQL enforcement at the type level is desirable

**Use a CHECK constraint when:**
- The field has two or three simple values not referenced elsewhere by name
- An enum type would be over-engineering

```sql
-- Enum (preferred for domain types)
CREATE TYPE public.subscription_status AS ENUM ('active', 'past_due', 'canceled', 'trialing');

-- CHECK constraint (acceptable for simple inline flags)
discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed'))
```

---

## Seed Data

Seed files live in `seeds/`. All inserts must use `ON CONFLICT … DO NOTHING` so re-applying
the full schema to an existing database does not fail or overwrite data.

```sql
INSERT INTO public.plans (id, name, slug, ...)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Starter', 'starter', ...),
  ('00000000-0000-0000-0000-000000000002', 'Pro',     'pro',     ...)
ON CONFLICT (slug) DO NOTHING;
```

Use hardcoded UUIDs for seed rows that are referenced by ID in application code, so the
same IDs exist in every environment.

---

## The `set_updated_at()` and `is_platform_admin()` Functions

Both are defined in `functions/helpers.sql` and exist in every environment.

- **Never recreate them.** Reference them by name.
- `set_updated_at()` → used in all `updated_at` triggers in `triggers/triggers.sql`
- `is_platform_admin(p_user_id uuid DEFAULT auth.uid())` → used in RLS policies and
  admin RPCs to gate access without causing recursion on the `platform_admins` table

---

## Apply Order (Fresh Database)

The full 30-step apply order is documented in `supabase/migrations/schema/README.md`.
The key dependency constraints are:

1. Enums before tables that use them
2. Tables before indexes, RLS policies, functions, or triggers that reference them
3. `functions/helpers.sql` before any `rls_policies/*.sql` file (`is_platform_admin` is called in policies)
4. All tables before all triggers
5. Seeds last
