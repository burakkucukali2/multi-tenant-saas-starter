# RLS Patterns Reference

All RLS policies live in `supabase/migrations/schema/rls_policies/`. Edit the file that
owns the table's domain. Every new table must have `ENABLE ROW LEVEL SECURITY` before any
policies are added.

---

## Pattern 1 — User Owns the Row

User can only access rows where `user_id = auth.uid()`.

```sql
ALTER TABLE public.things ENABLE ROW LEVEL SECURITY;

CREATE POLICY things_select_owner
  ON public.things
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY things_insert_owner
  ON public.things
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY things_update_owner
  ON public.things
  FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY things_delete_owner
  ON public.things
  FOR DELETE
  USING (user_id = auth.uid());
```

---

## Pattern 2 — Workspace Membership (Most Common)

User can access rows belonging to workspaces they are a member of.

```sql
ALTER TABLE public.things ENABLE ROW LEVEL SECURITY;

CREATE POLICY things_select_members
  ON public.things
  FOR SELECT
  USING (
    workspace_id IN (
      SELECT workspace_id FROM public.memberships WHERE user_id = auth.uid()
    )
  );

CREATE POLICY things_insert_members
  ON public.things
  FOR INSERT
  WITH CHECK (
    workspace_id IN (
      SELECT workspace_id FROM public.memberships WHERE user_id = auth.uid()
    )
  );
```

---

## Pattern 3 — Admin/Owner Only Mutation

All members can read; only owners and admins can mutate.

```sql
ALTER TABLE public.things ENABLE ROW LEVEL SECURITY;

-- All workspace members can read
CREATE POLICY things_select_members
  ON public.things
  FOR SELECT
  USING (
    workspace_id IN (
      SELECT workspace_id FROM public.memberships WHERE user_id = auth.uid()
    )
  );

-- Only owners and admins can insert, update, delete
CREATE POLICY things_insert_admins
  ON public.things
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.memberships
      WHERE user_id = auth.uid()
        AND workspace_id = things.workspace_id
        AND role IN ('owner', 'admin')
    )
  );

CREATE POLICY things_update_admins
  ON public.things
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.memberships
      WHERE user_id = auth.uid()
        AND workspace_id = things.workspace_id
        AND role IN ('owner', 'admin')
    )
  );

CREATE POLICY things_delete_admins
  ON public.things
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.memberships
      WHERE user_id = auth.uid()
        AND workspace_id = things.workspace_id
        AND role IN ('owner', 'admin')
    )
  );
```

---

## Pattern 4 — Platform Admin / Service-Role Only (No User Access)

Internal tables accessed only via the Supabase service-role client or platform-admin
SECURITY DEFINER RPCs. Authenticated users have zero direct access.

```sql
ALTER TABLE public.things ENABLE ROW LEVEL SECURITY;
-- No policies: authenticated users have no access.
-- Application uses the service-role client to bypass RLS.
-- Admin reads go through SECURITY DEFINER RPCs that call is_platform_admin().
```

Used for: `platform_admins`, `admin_audit_logs`, `otp_codes`, and internal config tables.

**Important:** Never query `platform_admins` directly inside an RLS policy — that causes
infinite recursion. Always use the `is_platform_admin()` helper from `functions/helpers.sql`,
which is `SECURITY DEFINER` and bypasses RLS internally.

```sql
-- Correct: uses the helper
CREATE POLICY things_select_admin
  ON public.things
  FOR SELECT
  USING (public.is_platform_admin(auth.uid()));

-- Wrong: causes infinite recursion
CREATE POLICY things_select_admin
  ON public.things
  FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.platform_admins WHERE user_id = auth.uid()));
```

---

## SECURITY DEFINER RPCs

RPCs that operate across multiple tables or need to bypass RLS use `SECURITY DEFINER`.
This is required for any RPC that touches more than one table.

```sql
CREATE OR REPLACE FUNCTION public.accept_invite(p_token text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER           -- runs with function owner's privileges, bypasses RLS
SET search_path = public   -- REQUIRED with SECURITY DEFINER — prevents search_path injection
AS $$
DECLARE
  v_invite public.invites;
BEGIN
  -- 1. ALWAYS verify caller identity first — before any reads or mutations
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'NOT_AUTHENTICATED';
  END IF;

  -- 2. Lock the row to prevent concurrent race conditions
  SELECT * INTO v_invite
  FROM public.invites
  WHERE token = p_token
  FOR UPDATE;              -- blocks a second concurrent call on the same token

  -- 3. Validate state
  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  IF v_invite.status != 'pending' THEN
    RAISE EXCEPTION 'INVITE_NOT_PENDING';
  END IF;

  IF v_invite.expires_at < now() THEN
    RAISE EXCEPTION 'INVITE_EXPIRED';
  END IF;

  -- 4. Perform mutations
  UPDATE public.invites
  SET status = 'accepted', accepted_at = now(), accepted_by = auth.uid()
  WHERE id = v_invite.id;

  INSERT INTO public.memberships (user_id, workspace_id, role)
  VALUES (auth.uid(), v_invite.workspace_id, v_invite.role::text);
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_invite(text) TO authenticated;
```

---

## FOR UPDATE Locking — When and Why

Use `SELECT … FOR UPDATE` when:
1. You read a row and then mutate it based on its current state
2. Multiple concurrent requests could race on the same row
3. You are enforcing a state machine transition (e.g. `pending → accepted`)

```sql
-- Without FOR UPDATE: two concurrent requests both read status='pending'
-- and both proceed — double-accept bug.

-- With FOR UPDATE: second request blocks until first commits.
-- After commit, second sees status='accepted' and raises INVITE_NOT_PENDING.

SELECT * INTO v_row FROM public.things WHERE id = p_id FOR UPDATE;
```

---

## Error Code Convention

`RAISE EXCEPTION` strings must be ALL_CAPS, underscore-separated codes. The service layer
maps these to user-facing messages in `mapXxxError()` functions.

```sql
RAISE EXCEPTION 'INVITE_NOT_FOUND';
RAISE EXCEPTION 'INVITE_EXPIRED';
RAISE EXCEPTION 'ALREADY_MEMBER';
RAISE EXCEPTION 'CANNOT_DEMOTE_SOLE_OWNER';
RAISE EXCEPTION 'USER_NOT_FOUND';
```

In the service layer:

```typescript
function mapInviteError(msg: string): string {
  if (msg.includes("INVITE_NOT_FOUND")) return "Invite not found.";
  if (msg.includes("INVITE_EXPIRED"))   return "This invite has expired.";
  if (msg.includes("ALREADY_MEMBER"))   return "This user is already a member.";
  return "Something went wrong. Please try again.";
}
```

Never use free-text exception messages — only ALL_CAPS codes that the service layer can
reliably pattern-match.
