-- Fix bootstrap_super_admin audit log: self-bootstrap must record the new super admin as actor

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
    p_user_id,
    'platform_admin.bootstrapped',
    'platform_admin',
    p_user_id,
    v_email,
    NULL,
    jsonb_build_object('email', v_email)
  );
END;
$$;
