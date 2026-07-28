---
name: db-migration
description: Add or update database objects — tables, columns, enums, indexes, RLS policies, functions, triggers, or seed data — following the schema-first architecture. Use when any database change is needed. The canonical source of truth is supabase/migrations/schema/; never write ad-hoc SQL or create standalone migration files.
---

# db-migration

This project uses a **schema-first architecture**. The canonical source of truth is the
`supabase/migrations/schema/` folder. You edit schema modules directly — you do not create
timestamp-named migration files. Read every rule below before touching any file.

---

## Step 1 — Read the Owning Schema Module

**MANDATORY before writing anything.** Identify which schema file owns the domain you are
changing and read it in full.

```
supabase/migrations/schema/
├── enums/enums.sql
├── tables/core.sql             ← profiles, workspaces, memberships
├── tables/invites.sql
├── tables/billing.sql
├── tables/billing_v2.sql
├── tables/enterprise.sql
├── tables/admin.sql            ← platform_admins, admin_audit_logs
├── tables/promo.sql            ← promo_codes, promo_code_redemptions, referrals
├── tables/auth_security.sql    ← otp_codes, legal_documents, project_locales
├── indexes/indexes.sql
├── indexes/enterprise_indexes.sql
├── rls_policies/core.sql
├── rls_policies/invites.sql
├── rls_policies/billing.sql
├── rls_policies/admin.sql
├── rls_policies/auth_security.sql
├── rls_policies/enterprise.sql
├── functions/helpers.sql       ← set_updated_at, is_platform_admin, admin_write_audit_log
├── functions/workspace.sql
├── functions/invites.sql
├── functions/admin_users.sql
├── functions/admin_platform_admins.sql
├── functions/admin_workspaces.sql
├── functions/admin_subscriptions.sql
├── functions/billing.sql
├── functions/admin_enterprise.sql
├── triggers/triggers.sql
└── seeds/
    ├── plans.sql
    ├── billing_settings.sql
    ├── project_locales.sql
    └── legal_documents.sql
```

Why: you must know what already exists before adding or changing anything. Existing tables,
enums, FK constraints, indexes, and RLS policies must not be re-declared. `set_updated_at()`
and `is_platform_admin()` already exist in `functions/helpers.sql` — reference them, never
recreate them.

If the change spans multiple files (e.g. new table + its RLS + a new RPC), read all of them
before writing a single line.

---

## Step 2 — Identify the Target File(s)

Map the change to the correct schema module. One concern per module — do not mix domains.

| What you're adding or changing        | Target file |
|--------------------------------------|-------------|
| New ENUM type                         | `enums/enums.sql` |
| New table (new domain)                | `tables/<domain>.sql` — create new file if no domain file exists |
| New column on existing table          | `tables/<domain>.sql` — `ALTER TABLE … ADD COLUMN` at the end |
| New table (existing domain)           | `tables/<domain>.sql` — append after last table in file |
| New index                             | `indexes/indexes.sql` — add under that table's section |
| New RLS policy                        | `rls_policies/<domain>.sql` |
| New function / RPC (workspace domain) | `functions/workspace.sql` |
| New function / RPC (admin domain)     | `functions/admin_users.sql`, `admin_workspaces.sql`, or `admin_subscriptions.sql` |
| New function / RPC (billing domain)   | `functions/billing.sql` |
| New trigger                           | `triggers/triggers.sql` |
| New seed data                         | `seeds/<name>.sql` — create new file if needed |
| Updating an existing function         | Edit the function in-place in its owning `functions/*.sql` file |

**New domain rule:** if you are adding a feature that does not fit any existing domain file,
create a new `tables/<domain>.sql`, `rls_policies/<domain>.sql`, and
`functions/<domain>.sql` and add the new file to the apply order in
`supabase/migrations/schema/README.md`.

---

## Step 3 — Edit the Schema Module

Make your change directly in the owning file. Follow the section structure already in the file.

### Adding a new table to an existing domain file

Append at the end of the file, mirroring the existing section style:

```sql
-- ---------- <table_name> ----------

CREATE TABLE public.<table_name> (
  id          uuid                     DEFAULT gen_random_uuid() NOT NULL,
  -- domain columns
  created_at  timestamp with time zone NOT NULL DEFAULT now(),
  updated_at  timestamp with time zone NOT NULL DEFAULT now()   -- only if mutable
);

ALTER TABLE public.<table_name> ADD CONSTRAINT <table_name>_pkey PRIMARY KEY (id);

-- FK constraints
ALTER TABLE public.<table_name>
  ADD CONSTRAINT <table_name>_<col>_fkey
  FOREIGN KEY (<col>) REFERENCES public.<parent> (id) ON DELETE CASCADE;
```

### Adding a new column to an existing table

Append an `ALTER TABLE` statement after the table's existing block:

```sql
ALTER TABLE public.<table_name>
  ADD COLUMN IF NOT EXISTS <column_name> <type> <constraints>;
```

Use `ADD COLUMN IF NOT EXISTS` so the statement is idempotent when re-applied.

### Adding a new function / RPC

Append to the owning functions file. Use `CREATE OR REPLACE FUNCTION` so the statement is
idempotent. See Step 6 for the full RPC template and rules.

### Updating an existing function

Edit the function body in-place in its owning file. The entire function is replaced when the
schema is re-applied because all functions use `CREATE OR REPLACE FUNCTION`.

---

## Step 4 — Section Structure

Every schema file uses this consistent header style. Match the style of the surrounding file
exactly — do not invent new section names.

```sql
-- ==========================================
-- SECTION NAME
-- ==========================================
```

For new tables within a file that already has multiple tables, use the lighter divider already
used in those files:

```sql
-- ---------- <table_name> ----------
```

---

## Step 5 — Table Conventions

Standard column set for new tables:

```sql
CREATE TABLE public.<name> (
  id           uuid                      DEFAULT gen_random_uuid() NOT NULL,
  -- domain columns here
  created_at   timestamp with time zone  NOT NULL DEFAULT now(),
  updated_at   timestamp with time zone  NOT NULL DEFAULT now()  -- omit if immutable
);
```

**Foreign key `ON DELETE` rules — follow without exception:**

| FK target | Rule | Reason |
|---|---|---|
| `→ profiles(id)` | `ON DELETE CASCADE` | User deleted → their data goes with them |
| `→ workspaces(id)` | `ON DELETE CASCADE` | Workspace deleted → all its data deleted |
| `→ auth.users(id)` | `ON DELETE CASCADE` | Auth account deleted → profile deleted |
| Audit/history FK (e.g., `accepted_by`, `banned_by`) | `ON DELETE SET NULL` | Preserve the event record even if the actor is later deleted |
| `→ subscriptions(id)` | `ON DELETE SET NULL` | Billing history preserved even after subscription ends |

**Index rules:**
- Always add an index for every FK column used in `WHERE` clauses
- Use partial indexes where appropriate: `WHERE status = 'pending'`
- Naming: `idx_<table>_<column>` or `idx_<table>_<col1>_<col2>`
- Add the new index to `indexes/indexes.sql` under the table's existing section comment

**Column type conventions:**

| Use case | Type |
|---|---|
| Primary key | `uuid DEFAULT gen_random_uuid() NOT NULL` |
| Timestamp (created/updated) | `timestamp with time zone NOT NULL DEFAULT now()` |
| Optional audit timestamp | `timestamp with time zone` (nullable) |
| Boolean flag | `boolean NOT NULL DEFAULT false` |
| Counter | `integer NOT NULL DEFAULT 0` |
| JSON data | `jsonb` (never `json`) |
| FK (required) | `uuid NOT NULL REFERENCES public.<table>(id) ON DELETE CASCADE` |
| FK (nullable audit) | `uuid REFERENCES public.profiles(id) ON DELETE SET NULL` |
| Enum column | `public.<enum_name> NOT NULL DEFAULT '<value>'` |
| Status / role text field | Use an enum or `CHECK (col IN ('a','b','c'))` — never bare `text` |

**`updated_at` trigger** — `set_updated_at()` already exists in `functions/helpers.sql`. Do not
recreate it. Add the trigger to `triggers/triggers.sql`:

```sql
CREATE TRIGGER set_<table>_updated_at
  BEFORE UPDATE ON public.<table>
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
```

---

## Step 6 — RLS Rules

**Every new table MUST have RLS enabled.** Add `ENABLE ROW LEVEL SECURITY` to the owning
`rls_policies/<domain>.sql` file, followed by the minimum policies required.

```sql
-- ---------- <table_name> ----------

ALTER TABLE public.<table_name> ENABLE ROW LEVEL SECURITY;

CREATE POLICY <table_name>_select_members
  ON public.<table_name>
  FOR SELECT
  USING ( ... );
```

**Policy naming:** `<table>_<operation>_<who>`

```
things_select_members     — workspace members can SELECT
things_insert_admins      — only owners/admins can INSERT
things_update_admins      — only owners/admins can UPDATE
things_delete_owners      — only owners can DELETE
```

**Admin-only tables** (no direct user access — service-role client used exclusively):

```sql
ALTER TABLE public.<name> ENABLE ROW LEVEL SECURITY;
-- No policies: accessed exclusively via service-role client.
```

See `references/rls_patterns.md` for the four verbatim policy templates.

---

## Step 7 — RPC / Function Conventions

```sql
CREATE OR REPLACE FUNCTION public.<function_name>(
  p_param1  type,
  p_param2  type DEFAULT default_value
)
RETURNS <return_type>
LANGUAGE plpgsql
SECURITY DEFINER          -- REQUIRED for all multi-table RPCs
SET search_path = public  -- REQUIRED with SECURITY DEFINER — prevents search_path injection
AS $$
DECLARE
  v_local_var type;
BEGIN
  -- 1. VERIFY CALLER IDENTITY FIRST — before any reads or mutations
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;
  -- (or check membership for non-admin RPCs)

  -- 2. FOR UPDATE locking for race-condition-safe state transitions
  SELECT * INTO v_local_var
  FROM public.some_table
  WHERE id = p_param1
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'RECORD_NOT_FOUND';
  END IF;

  -- 3. Validate preconditions
  IF v_local_var.status != 'pending' THEN
    RAISE EXCEPTION 'INVALID_STATUS';
  END IF;

  -- 4. Perform mutations
  UPDATE public.some_table SET ... WHERE id = p_param1;

  RETURN ...;
END;
$$;

GRANT EXECUTE ON FUNCTION public.<function_name>(<param_types>) TO authenticated;
```

**RPC rules — non-negotiable:**

- `SECURITY DEFINER` on every function that touches more than one table
- `SET search_path = public` always accompanies `SECURITY DEFINER`
- Verify caller identity/permission as the **very first statement** in `BEGIN`
- Use `SELECT … FOR UPDATE` for any state-machine transition (pending→accepted, etc.)
- `RAISE EXCEPTION` with ALL_CAPS underscore-separated error codes — the service layer maps these to user-facing messages
- `GRANT EXECUTE ON FUNCTION … TO authenticated;` after every new function
- Use `CREATE OR REPLACE FUNCTION` — idempotent, safe to re-apply

**Error code examples:**

```sql
RAISE EXCEPTION 'INVITE_NOT_FOUND';
RAISE EXCEPTION 'INVITE_EXPIRED';
RAISE EXCEPTION 'ALREADY_MEMBER';
RAISE EXCEPTION 'CANNOT_DEMOTE_SOLE_OWNER';
```

---

## Step 8 — Seed Data

Seed files live in `seeds/`. They use `ON CONFLICT … DO NOTHING` so re-applying is safe.

```sql
INSERT INTO public.<table> (<cols>)
VALUES (...)
ON CONFLICT (<unique_col>) DO NOTHING;
```

Use hardcoded UUIDs for any seed rows that are referenced by ID elsewhere in the codebase,
so the same IDs are available in every environment.

---

## Step 9 — Deploying Changes

After editing schema modules, apply the changes to the live database. Use whichever method
matches your setup (documented in full in `supabase/migrations/schema/README.md`):

**Option A — Supabase Dashboard SQL Editor (no tooling required):**
Open the changed file(s), copy the new SQL, paste into the SQL Editor, and run. Only run the
new statements you added — not the entire file — unless you are setting up a fresh database.

**Option B — `psql` (for the specific changed statements):**
```bash
psql "$DATABASE_URL" -f <path-to-changed-sql-snippet>
```

**Option C — Full fresh database setup (new machine / new Supabase project):**
```bash
npm run db:migrate
```
This applies all schema files in the correct order (30 steps). See `supabase/migrations/schema/README.md`
for the full apply order and connection string instructions. When adding a new schema file, append it to the `db:migrate` script in `package.json` in dependency order.

---

## Step 10 — Final Checklist

Before marking the task complete:

- [ ] Read the owning schema file(s) before writing anything
- [ ] Change is in the correct owning file — not scattered or duplicated
- [ ] New table has `ENABLE ROW LEVEL SECURITY` in the owning `rls_policies/*.sql` file
- [ ] All user-facing tables have at least SELECT and INSERT policies
- [ ] Every FK has an explicit `ON DELETE` rule
- [ ] Every FK column used in `WHERE` clauses has an index in `indexes/indexes.sql`
- [ ] New trigger added to `triggers/triggers.sql` (not recreating `set_updated_at`)
- [ ] New seed file uses `ON CONFLICT … DO NOTHING`
- [ ] New/updated RPCs use `SECURITY DEFINER` + `SET search_path = public`
- [ ] Caller identity verified as first statement in every RPC
- [ ] `RAISE EXCEPTION` strings are ALL_CAPS error codes
- [ ] `GRANT EXECUTE` included for every new function
- [ ] `ALTER TABLE … ADD COLUMN IF NOT EXISTS` used for new columns on existing tables
- [ ] `CREATE OR REPLACE FUNCTION` used for all functions (idempotent)
- [ ] `README.md` apply-order updated if a new schema file was created

---

## Anti-Patterns

- ❌ Creating a timestamp-named migration file (`20260101000000_*.sql`) — this project no longer uses that pattern
- ❌ Ad-hoc SQL anywhere in application code (services, actions, components, hooks)
- ❌ Mixing domains in one schema file (e.g., adding a billing table to `tables/core.sql`)
- ❌ Duplicating a table, enum, or function definition across multiple schema files
- ❌ Omitting `ENABLE ROW LEVEL SECURITY` on any new table
- ❌ Writing an RLS policy that grants access without verifying workspace membership or ownership
- ❌ Using `CREATE FUNCTION` instead of `CREATE OR REPLACE FUNCTION` (breaks re-application)
- ❌ `SECURITY DEFINER` without `SET search_path = public`
- ❌ Any mutation in an RPC before verifying the caller's identity
- ❌ Missing `ON DELETE` rule on any FK column
- ❌ `text` columns for status/role fields without a CHECK constraint or enum
- ❌ Recreating `set_updated_at()` or `is_platform_admin()` — they already exist in `functions/helpers.sql`
- ❌ Using `ADD COLUMN` without `IF NOT EXISTS` when altering existing tables

---

## Reference Documentation

- `references/rls_patterns.md` — four verbatim RLS policy templates + SECURITY DEFINER pattern
- `references/schema_conventions.md` — annotated schema module walkthrough + column type guide
- `supabase/migrations/schema/README.md` — full folder map + apply order + deployment instructions
