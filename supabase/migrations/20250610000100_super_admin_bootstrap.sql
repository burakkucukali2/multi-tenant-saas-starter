-- Super Admin bootstrap: singleton constraint, bootstrap RPC, workspace isolation hardening

CREATE UNIQUE INDEX IF NOT EXISTS platform_admins_one_super_admin
  ON public.platform_admins ((true))
  WHERE role = 'super_admin'::public.platform_admin_role;


CREATE OR REPLACE FUNCTION public.bootstrap_super_admin(
  p_user_id uuid,
  p_email   text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email           text;
  v_profile_email   text;
  v_existing_user   uuid;
  v_is_banned       boolean;
  v_deleted_at      timestamp with time zone;
  v_membership_count int;
BEGIN
  v_email := lower(trim(p_email));
  IF v_email IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'INVALID_SUPER_ADMIN_EMAIL';
  END IF;

  SELECT user_id INTO v_existing_user
  FROM public.platform_admins
  WHERE role = 'super_admin'::public.platform_admin_role
  LIMIT 1;

  IF v_existing_user IS NOT NULL THEN
    IF v_existing_user = p_user_id THEN
      RETURN;
    END IF;
    RAISE EXCEPTION 'SUPER_ADMIN_ALREADY_BOOTSTRAPPED';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  SELECT lower(trim(email)), is_banned, deleted_at
  INTO v_profile_email, v_is_banned, v_deleted_at
  FROM public.profiles
  WHERE id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND';
  END IF;

  IF v_profile_email IS DISTINCT FROM v_email THEN
    RAISE EXCEPTION 'SUPER_ADMIN_EMAIL_MISMATCH';
  END IF;

  IF v_is_banned THEN
    RAISE EXCEPTION 'USER_BANNED';
  END IF;

  IF v_deleted_at IS NOT NULL THEN
    RAISE EXCEPTION 'USER_DELETED';
  END IF;

  SELECT COUNT(*) INTO v_membership_count
  FROM public.memberships
  WHERE user_id = p_user_id;

  IF v_membership_count > 0 THEN
    RAISE EXCEPTION 'SUPER_ADMIN_CANNOT_HAVE_MEMBERSHIPS';
  END IF;

  INSERT INTO public.platform_admins (user_id, role, accepted_at)
  VALUES (p_user_id, 'super_admin'::public.platform_admin_role, now());

  PERFORM public.admin_write_audit_log(
    NULL,
    'platform_admin.bootstrapped',
    'platform_admin',
    p_user_id,
    v_email,
    NULL,
    jsonb_build_object('email', v_email)
  );
END;
$$;


DROP POLICY IF EXISTS "admin or owner can add members" ON public.memberships;

CREATE POLICY "admin or owner can add members"
  ON public.memberships
  FOR INSERT
  WITH CHECK (
    public.is_workspace_admin_or_owner(workspace_id)
    AND NOT public.is_platform_admin(user_id)
  );


CREATE OR REPLACE FUNCTION public.admin_add_workspace_member(
  p_workspace_id uuid,
  p_user_id      uuid,
  p_role         text DEFAULT 'member',
  p_reason       text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_workspace_name text;
  v_user_email     text;
  v_membership_id  uuid;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  IF p_role NOT IN ('owner', 'admin', 'member') THEN
    RAISE EXCEPTION 'Invalid role: %', p_role;
  END IF;

  IF p_role = 'owner' THEN
    PERFORM public.require_super_admin();
  END IF;

  IF public.is_platform_admin(p_user_id) THEN
    RAISE EXCEPTION 'PLATFORM_ADMIN_CANNOT_JOIN_WORKSPACE';
  END IF;

  SELECT name INTO v_workspace_name FROM public.workspaces WHERE id = p_workspace_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace not found';
  END IF;

  SELECT email INTO v_user_email FROM public.profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.memberships
    WHERE workspace_id = p_workspace_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'User is already a member of this workspace';
  END IF;

  INSERT INTO public.memberships (workspace_id, user_id, role)
  VALUES (p_workspace_id, p_user_id, p_role)
  RETURNING id INTO v_membership_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'add_workspace_member',
    'workspace',
    p_workspace_id,
    v_workspace_name,
    p_reason,
    jsonb_build_object('user_id', p_user_id, 'user_email', v_user_email, 'role', p_role)
  );

  RETURN (
    SELECT row_to_json(m)
    FROM (
      SELECT
        mb.id,
        mb.role,
        mb.created_at,
        pr.id   AS user_id,
        pr.email,
        pr.full_name,
        pr.avatar_url
      FROM public.memberships mb
      JOIN public.profiles pr ON pr.id = mb.user_id
      WHERE mb.id = v_membership_id
    ) m
  );
END;
$$;


CREATE OR REPLACE FUNCTION public.create_invite(
  p_workspace_id  uuid,
  p_email         text,
  p_role          public.invite_role,
  p_token         text,
  p_expires_at    timestamp with time zone
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_caller_role  text;
  v_email        text;
  v_invite_id    uuid;
BEGIN
  v_email := lower(trim(p_email));

  SELECT role INTO v_caller_role
  FROM public.memberships
  WHERE user_id = auth.uid() AND workspace_id = p_workspace_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'FORBIDDEN: caller is not a member of this workspace';
  END IF;

  IF v_caller_role NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'FORBIDDEN: only admins and owners can invite members';
  END IF;

  IF v_caller_role = 'admin' AND p_role = 'owner' THEN
    RAISE EXCEPTION 'FORBIDDEN: admins cannot assign the owner role';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.platform_admins pa
    JOIN public.profiles pr ON pr.id = pa.user_id
    WHERE lower(trim(pr.email)) = v_email
      AND pa.disabled_at IS NULL
  ) THEN
    RAISE EXCEPTION 'PLATFORM_ADMIN_CANNOT_JOIN_WORKSPACE';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.memberships m
    JOIN public.profiles pr ON pr.id = m.user_id
    WHERE m.workspace_id = p_workspace_id
      AND lower(pr.email) = v_email
  ) THEN
    RAISE EXCEPTION 'ALREADY_MEMBER';
  END IF;

  INSERT INTO public.invites (
    email, role, workspace_id, token, invited_by, expires_at
  )
  VALUES (
    v_email, p_role, p_workspace_id, p_token, auth.uid(), p_expires_at
  )
  RETURNING id INTO v_invite_id;

  RETURN v_invite_id;
END;
$$;


CREATE OR REPLACE FUNCTION public.admin_disable_platform_admin(p_admin_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_target public.platform_admins;
BEGIN
  PERFORM public.require_super_admin();

  SELECT * INTO v_target FROM public.platform_admins WHERE id = p_admin_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ADMIN_NOT_FOUND';
  END IF;

  IF auth.uid() = v_target.user_id THEN
    RAISE EXCEPTION 'FORBIDDEN: cannot disable yourself';
  END IF;

  IF v_target.role = 'super_admin'::public.platform_admin_role THEN
    RAISE EXCEPTION 'CANNOT_DISABLE_SUPER_ADMIN';
  END IF;

  UPDATE public.platform_admins SET disabled_at = now() WHERE id = p_admin_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'platform_admin.disabled',
    'platform_admin',
    v_target.user_id,
    (SELECT email FROM public.profiles WHERE id = v_target.user_id),
    NULL,
    '{}'::jsonb
  );
END;
$$;
