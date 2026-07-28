-- Production SaaS Starter — baseline database migration
-- Generated from supabase/migrations/schema/ modules. Immutable after commit.
-- Future changes: append-only timestamp migrations in supabase/migrations/


-- =============================================================================
-- 1. EXTENSIONS
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
-- =============================================================================
-- 2. ENUMS
-- =============================================================================

-- ==========================================
-- ENUMS
-- All custom PostgreSQL enum types.
-- ==========================================


-- Invite role options
CREATE TYPE public.invite_role AS ENUM ('owner', 'admin', 'member');

-- Invite lifecycle states
CREATE TYPE public.invite_status AS ENUM ('pending', 'accepted', 'expired', 'revoked');

-- Platform admin role hierarchy
CREATE TYPE public.platform_admin_role AS ENUM ('super_admin', 'platform_admin', 'platform_viewer');

-- Billing model types
CREATE TYPE public.billing_model AS ENUM ('seat_based', 'usage_based', 'credit_based', 'tier_based');

-- Billing recurrence interval
CREATE TYPE public.billing_interval AS ENUM ('month', 'year');

-- Subscription lifecycle states
CREATE TYPE public.subscription_status AS ENUM ('active', 'trialing', 'past_due', 'canceled', 'incomplete', 'upgrade_pending', 'expired', 'unpaid');

-- Legal document kinds
CREATE TYPE public.legal_document_type AS ENUM ('terms', 'privacy');
-- =============================================================================
-- 3. TABLES
-- =============================================================================

-- ==========================================
-- CORE TABLES
-- profiles, workspaces, memberships
-- ==========================================


-- profiles: one row per authenticated user, linked to auth.users
CREATE TABLE public.profiles (
  id                   uuid                      NOT NULL,
  email                text                      NOT NULL,
  full_name            text,
  avatar_url           text,
  two_factor_enabled   boolean                   NOT NULL DEFAULT false,
  is_banned            boolean                   NOT NULL DEFAULT false,
  banned_at            timestamp with time zone,
  banned_by            uuid,
  ban_reason           text,
  deleted_at           timestamp with time zone  DEFAULT NULL,
  created_at           timestamp with time zone  DEFAULT now()
);

ALTER TABLE public.profiles ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_id_fkey
  FOREIGN KEY (id) REFERENCES auth.users (id) ON DELETE CASCADE;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_banned_by_fkey
  FOREIGN KEY (banned_by) REFERENCES public.profiles (id) ON DELETE SET NULL;


-- workspaces
CREATE TABLE public.workspaces (
  id          uuid                        DEFAULT gen_random_uuid() NOT NULL,
  name        text                        NOT NULL,
  slug        text                        NOT NULL,
  created_by  uuid,
  is_banned   boolean                     NOT NULL DEFAULT false,
  banned_at   timestamp with time zone,
  banned_by   uuid,
  ban_reason  text,
  created_at  timestamp without time zone DEFAULT now()
);

ALTER TABLE public.workspaces ADD CONSTRAINT workspaces_pkey PRIMARY KEY (id);

ALTER TABLE public.workspaces
  ADD CONSTRAINT workspaces_created_by_fkey
  FOREIGN KEY (created_by) REFERENCES public.profiles (id) ON DELETE SET NULL;

ALTER TABLE public.workspaces
  ADD CONSTRAINT workspaces_banned_by_fkey
  FOREIGN KEY (banned_by) REFERENCES public.profiles (id) ON DELETE SET NULL;


-- memberships: join table linking users to workspaces with a role
CREATE TABLE public.memberships (
  id           uuid                        DEFAULT gen_random_uuid() NOT NULL,
  user_id      uuid,
  workspace_id uuid,
  role         text                        DEFAULT 'member'::text NOT NULL,
  created_at   timestamp without time zone DEFAULT now()
);

ALTER TABLE public.memberships ADD CONSTRAINT memberships_pkey PRIMARY KEY (id);

ALTER TABLE public.memberships
  ADD CONSTRAINT memberships_role_check CHECK (role IN ('owner', 'admin', 'member'));

ALTER TABLE public.memberships
  ADD CONSTRAINT memberships_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles (id) ON DELETE CASCADE;

ALTER TABLE public.memberships
  ADD CONSTRAINT memberships_workspace_id_fkey
  FOREIGN KEY (workspace_id) REFERENCES public.workspaces (id) ON DELETE CASCADE;

-- ==========================================
-- TABLE: invites
-- Full invite lifecycle: pending → accepted | expired | revoked
-- ==========================================

CREATE TABLE public.invites (
  id           uuid                      DEFAULT gen_random_uuid() NOT NULL,
  email        text                      NOT NULL,
  role         public.invite_role        NOT NULL DEFAULT 'member',
  workspace_id uuid                      NOT NULL,
  token        text                      NOT NULL,
  status       public.invite_status      NOT NULL DEFAULT 'pending',
  invited_by   uuid                      NOT NULL,
  accepted_at  timestamp with time zone,
  accepted_by  uuid,
  revoked_at   timestamp with time zone,
  revoked_by   uuid,
  expires_at   timestamp with time zone  NOT NULL,
  created_at   timestamp with time zone  DEFAULT now() NOT NULL,
  updated_at   timestamp with time zone  DEFAULT now() NOT NULL,

  CONSTRAINT invites_email_lowercase CHECK (email = lower(email)),
  CONSTRAINT invites_email_format    CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

ALTER TABLE public.invites ADD CONSTRAINT invites_pkey    PRIMARY KEY (id);
ALTER TABLE public.invites ADD CONSTRAINT invites_token_key UNIQUE (token);

ALTER TABLE public.invites
  ADD CONSTRAINT invites_workspace_id_fkey
  FOREIGN KEY (workspace_id) REFERENCES public.workspaces (id) ON DELETE CASCADE;

ALTER TABLE public.invites
  ADD CONSTRAINT invites_invited_by_fkey
  FOREIGN KEY (invited_by) REFERENCES public.profiles (id) ON DELETE CASCADE;

ALTER TABLE public.invites
  ADD CONSTRAINT invites_accepted_by_fkey
  FOREIGN KEY (accepted_by) REFERENCES public.profiles (id) ON DELETE SET NULL;

ALTER TABLE public.invites
  ADD CONSTRAINT invites_revoked_by_fkey
  FOREIGN KEY (revoked_by) REFERENCES public.profiles (id) ON DELETE SET NULL;

-- ==========================================
-- BILLING TABLES
-- plans, subscriptions, usage, usage_events, billing_settings
-- ==========================================


-- plans: product catalog
CREATE TABLE public.plans (
  id                          uuid                      DEFAULT gen_random_uuid() NOT NULL,
  name                        text                      NOT NULL,
  slug                        text                      NOT NULL,
  description                 text,
  billing_model               public.billing_model      NOT NULL,
  stripe_product_id           text,
  stripe_price_id             text,
  price_amount                integer,
  currency                    text                      NOT NULL DEFAULT 'usd',
  interval                    public.billing_interval   NOT NULL,
  features                    jsonb                     NOT NULL DEFAULT '[]'::jsonb,
  limits                      jsonb                     NOT NULL DEFAULT '{}'::jsonb,
  is_active                   boolean                   NOT NULL DEFAULT true,
  yearly_discount_percentage  integer,
  name_i18n                   jsonb,
  description_i18n            jsonb,
  features_i18n               jsonb,
  limits_i18n                 jsonb,
  created_at                  timestamp with time zone  NOT NULL DEFAULT now(),
  updated_at                  timestamp with time zone  NOT NULL DEFAULT now(),

  CONSTRAINT plans_yearly_discount_check CHECK (
    yearly_discount_percentage IS NULL
    OR (yearly_discount_percentage > 0 AND yearly_discount_percentage < 100)
  )
);

ALTER TABLE public.plans ADD CONSTRAINT plans_pkey     PRIMARY KEY (id);
ALTER TABLE public.plans ADD CONSTRAINT plans_slug_key UNIQUE (slug);


-- subscriptions: links workspaces to plans via Stripe
CREATE TABLE public.subscriptions (
  id                       uuid                       DEFAULT gen_random_uuid() NOT NULL,
  workspace_id             uuid                       NOT NULL,
  plan_id                  uuid                       NOT NULL,
  stripe_subscription_id   text                       NOT NULL,
  stripe_customer_id       text                       NOT NULL,
  status                   public.subscription_status NOT NULL DEFAULT 'incomplete',
  current_period_start     timestamp with time zone   NOT NULL,
  current_period_end       timestamp with time zone   NOT NULL,
  cancel_at_period_end     boolean                    NOT NULL DEFAULT false,
  trial_end                timestamp with time zone,
  metadata                 jsonb                      NOT NULL DEFAULT '{}'::jsonb,
  created_at               timestamp with time zone   NOT NULL DEFAULT now(),
  updated_at               timestamp with time zone   NOT NULL DEFAULT now()
);

ALTER TABLE public.subscriptions ADD CONSTRAINT subscriptions_pkey PRIMARY KEY (id);

ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_stripe_subscription_id_key UNIQUE (stripe_subscription_id);

ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_workspace_id_fkey
  FOREIGN KEY (workspace_id) REFERENCES public.workspaces (id) ON DELETE CASCADE;

ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_plan_id_fkey
  FOREIGN KEY (plan_id) REFERENCES public.plans (id) ON DELETE RESTRICT;


-- usage: aggregate metered billing counters per (workspace, metric, period)
CREATE TABLE public.usage (
  id               uuid                      DEFAULT gen_random_uuid() NOT NULL,
  workspace_id     uuid                      NOT NULL,
  subscription_id  uuid,
  metric           varchar(255)              NOT NULL,
  quantity         bigint                    NOT NULL DEFAULT 0,
  recorded_at      timestamp with time zone  NOT NULL DEFAULT now(),
  period_start     timestamp with time zone  NOT NULL,
  period_end       timestamp with time zone  NOT NULL
);

ALTER TABLE public.usage ADD CONSTRAINT usage_pkey PRIMARY KEY (id);

ALTER TABLE public.usage
  ADD CONSTRAINT usage_workspace_id_fkey
  FOREIGN KEY (workspace_id) REFERENCES public.workspaces (id) ON DELETE CASCADE;

ALTER TABLE public.usage
  ADD CONSTRAINT usage_subscription_id_fkey
  FOREIGN KEY (subscription_id) REFERENCES public.subscriptions (id) ON DELETE SET NULL;


-- usage_events: raw append-only event log (source for aggregate)
CREATE TABLE public.usage_events (
  id            uuid                      NOT NULL DEFAULT gen_random_uuid(),
  workspace_id  uuid                      NOT NULL,
  user_id       uuid,
  event_type    varchar(255)              NOT NULL,
  event_id      text                      NOT NULL,
  metric        varchar(255)              NOT NULL,
  value         bigint                    NOT NULL DEFAULT 0,
  metadata      jsonb                     NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamp with time zone  NOT NULL DEFAULT now()
);

ALTER TABLE public.usage_events ADD CONSTRAINT usage_events_pkey          PRIMARY KEY (id);
ALTER TABLE public.usage_events ADD CONSTRAINT usage_events_event_id_key  UNIQUE (event_id);

ALTER TABLE public.usage_events
  ADD CONSTRAINT usage_events_workspace_id_fkey
  FOREIGN KEY (workspace_id) REFERENCES public.workspaces (id) ON DELETE CASCADE;

ALTER TABLE public.usage_events
  ADD CONSTRAINT usage_events_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles (id) ON DELETE SET NULL;


-- billing_settings: singleton row holding platform-wide billing config
CREATE TABLE public.billing_settings (
  id                         text    PRIMARY KEY DEFAULT 'platform',
  yearly_discount_percentage integer,
  created_at                 timestamp with time zone NOT NULL DEFAULT now(),
  updated_at                 timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT billing_settings_singleton CHECK (id = 'platform'),
  CONSTRAINT billing_settings_discount_check CHECK (
    yearly_discount_percentage IS NULL
    OR (yearly_discount_percentage > 0 AND yearly_discount_percentage < 100)
  )
);

-- ==========================================
-- ADMIN TABLES
-- platform_admins, admin_audit_logs
-- ==========================================


-- platform_admins: users who can access /admin
CREATE TABLE IF NOT EXISTS public.platform_admins (
  id          uuid                     NOT NULL DEFAULT gen_random_uuid(),
  user_id     uuid                     NOT NULL,
  created_at  timestamp with time zone NOT NULL DEFAULT now(),
  created_by  uuid
);

ALTER TABLE public.platform_admins
  ADD COLUMN IF NOT EXISTS role public.platform_admin_role NOT NULL DEFAULT 'super_admin';

ALTER TABLE public.platform_admins
  ADD COLUMN IF NOT EXISTS disabled_at timestamp with time zone;

ALTER TABLE public.platform_admins
  ADD COLUMN IF NOT EXISTS invited_by uuid;

ALTER TABLE public.platform_admins
  ADD COLUMN IF NOT EXISTS accepted_at timestamp with time zone;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admins'
      AND c.conname = 'platform_admins_pkey'
  ) THEN
    ALTER TABLE public.platform_admins ADD CONSTRAINT platform_admins_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admins'
      AND c.conname = 'platform_admins_user_id_key'
  ) THEN
    ALTER TABLE public.platform_admins ADD CONSTRAINT platform_admins_user_id_key UNIQUE (user_id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admins'
      AND c.conname = 'platform_admins_user_id_fkey'
  ) THEN
    ALTER TABLE public.platform_admins
      ADD CONSTRAINT platform_admins_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES public.profiles (id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admins'
      AND c.conname = 'platform_admins_created_by_fkey'
  ) THEN
    ALTER TABLE public.platform_admins
      ADD CONSTRAINT platform_admins_created_by_fkey
      FOREIGN KEY (created_by) REFERENCES public.profiles (id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admins'
      AND c.conname = 'platform_admins_invited_by_fkey'
  ) THEN
    ALTER TABLE public.platform_admins
      ADD CONSTRAINT platform_admins_invited_by_fkey
      FOREIGN KEY (invited_by) REFERENCES public.profiles (id) ON DELETE SET NULL;
  END IF;
END $$;


-- platform_admin_invites: invite flow for platform admins (no workspace)
CREATE TABLE IF NOT EXISTS public.platform_admin_invites (
  id           uuid                      DEFAULT gen_random_uuid() NOT NULL,
  email        text                      NOT NULL,
  role         public.platform_admin_role NOT NULL DEFAULT 'platform_viewer',
  token_hash   text                      NOT NULL,
  status       public.invite_status      NOT NULL DEFAULT 'pending',
  invited_by   uuid                      NOT NULL,
  accepted_at  timestamp with time zone,
  accepted_by  uuid,
  revoked_at   timestamp with time zone,
  revoked_by   uuid,
  expires_at   timestamp with time zone  NOT NULL,
  created_at   timestamp with time zone  DEFAULT now() NOT NULL,
  updated_at   timestamp with time zone  DEFAULT now() NOT NULL,

  CONSTRAINT platform_admin_invites_email_lowercase CHECK (email = lower(email)),
  CONSTRAINT platform_admin_invites_email_format    CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admin_invites'
      AND c.conname = 'platform_admin_invites_pkey'
  ) THEN
    ALTER TABLE public.platform_admin_invites ADD CONSTRAINT platform_admin_invites_pkey PRIMARY KEY (id);
  END IF;
END $$;

ALTER TABLE public.platform_admin_invites
  ADD COLUMN IF NOT EXISTS token_hash text;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'platform_admin_invites'
      AND column_name = 'token'
  ) THEN
    UPDATE public.platform_admin_invites
    SET token_hash = encode(digest(token, 'sha256'), 'hex')
    WHERE token_hash IS NULL AND token IS NOT NULL;

    ALTER TABLE public.platform_admin_invites DROP CONSTRAINT IF EXISTS platform_admin_invites_token_key;
    DROP INDEX IF EXISTS public.idx_platform_admin_invites_token;
    ALTER TABLE public.platform_admin_invites DROP COLUMN IF EXISTS token;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'platform_admin_invites'
      AND column_name = 'token_hash'
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.platform_admin_invites WHERE token_hash IS NULL
  ) THEN
    ALTER TABLE public.platform_admin_invites ALTER COLUMN token_hash SET NOT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admin_invites'
      AND c.conname = 'platform_admin_invites_token_hash_key'
  ) THEN
    ALTER TABLE public.platform_admin_invites ADD CONSTRAINT platform_admin_invites_token_hash_key UNIQUE (token_hash);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admin_invites'
      AND c.conname = 'platform_admin_invites_invited_by_fkey'
  ) THEN
    ALTER TABLE public.platform_admin_invites
      ADD CONSTRAINT platform_admin_invites_invited_by_fkey
      FOREIGN KEY (invited_by) REFERENCES public.profiles (id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admin_invites'
      AND c.conname = 'platform_admin_invites_accepted_by_fkey'
  ) THEN
    ALTER TABLE public.platform_admin_invites
      ADD CONSTRAINT platform_admin_invites_accepted_by_fkey
      FOREIGN KEY (accepted_by) REFERENCES public.profiles (id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'platform_admin_invites'
      AND c.conname = 'platform_admin_invites_revoked_by_fkey'
  ) THEN
    ALTER TABLE public.platform_admin_invites
      ADD CONSTRAINT platform_admin_invites_revoked_by_fkey
      FOREIGN KEY (revoked_by) REFERENCES public.profiles (id) ON DELETE SET NULL;
  END IF;
END $$;


-- admin_audit_logs: immutable append-only log of all platform admin actions
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id            uuid                     NOT NULL DEFAULT gen_random_uuid(),
  admin_id      uuid                     NOT NULL,
  action        text                     NOT NULL,
  target_type   text                     NOT NULL,
  target_id     uuid                     NOT NULL,
  target_label  text,
  reason        text,
  metadata      jsonb                    NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamp with time zone NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'admin_audit_logs'
      AND c.conname = 'admin_audit_logs_pkey'
  ) THEN
    ALTER TABLE public.admin_audit_logs ADD CONSTRAINT admin_audit_logs_pkey PRIMARY KEY (id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname = 'admin_audit_logs'
      AND c.conname = 'admin_audit_logs_admin_id_fkey'
  ) THEN
    ALTER TABLE public.admin_audit_logs
      ADD CONSTRAINT admin_audit_logs_admin_id_fkey
      FOREIGN KEY (admin_id) REFERENCES public.profiles (id) ON DELETE CASCADE;
  END IF;
END $$;

ALTER TABLE public.admin_audit_logs
  DROP CONSTRAINT IF EXISTS admin_audit_logs_admin_id_fkey;

ALTER TABLE public.admin_audit_logs
  ADD CONSTRAINT admin_audit_logs_admin_id_fkey
  FOREIGN KEY (admin_id) REFERENCES public.profiles (id) ON DELETE CASCADE;

-- ==========================================
-- PROMO & REFERRAL TABLES
-- promo_codes, promo_code_redemptions, referrals
-- ==========================================


-- promo_codes: discount codes linked to Stripe coupons
CREATE TABLE public.promo_codes (
  id                          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  code                        text        UNIQUE NOT NULL,
  discount_type               text        NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value              integer     NOT NULL CHECK (discount_value > 0),
  stripe_coupon_id            text,
  stripe_promotion_code_id    text,
  max_redemptions             integer,
  current_redemptions         integer     NOT NULL DEFAULT 0,
  expires_at                  timestamptz,
  is_active                   boolean     NOT NULL DEFAULT true,
  referral_owner_user_id      uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  referral_owner_workspace_id uuid        REFERENCES public.workspaces(id) ON DELETE SET NULL,
  created_by                  uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at                  timestamptz NOT NULL DEFAULT now()
);


-- promo_code_redemptions: per-workspace usage tracking
CREATE TABLE public.promo_code_redemptions (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  promo_code_id   uuid        NOT NULL REFERENCES public.promo_codes(id) ON DELETE CASCADE,
  workspace_id    uuid        NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id         uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  subscription_id uuid        REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);


-- referrals: promo-code-driven conversions to paid subscriptions
CREATE TABLE public.referrals (
  id                    uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  promo_code_id         uuid        NOT NULL REFERENCES public.promo_codes(id) ON DELETE RESTRICT,
  referrer_user_id      uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  referrer_workspace_id uuid        REFERENCES public.workspaces(id) ON DELETE SET NULL,
  referred_user_id      uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  referred_workspace_id uuid        UNIQUE REFERENCES public.workspaces(id) ON DELETE SET NULL,
  subscription_id       uuid        REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  status                text        NOT NULL DEFAULT 'pending'
                                    CHECK (status IN ('pending', 'converted', 'rewarded')),
  reward_amount         integer,
  reward_granted        boolean     NOT NULL DEFAULT false,
  created_at            timestamptz NOT NULL DEFAULT now()
);

-- ==========================================
-- AUTH & SECURITY TABLES
-- otp_codes, legal_documents, project_locales
-- ==========================================


-- otp_codes: short-lived hashed one-time passwords for email 2FA
CREATE TABLE public.otp_codes (
  id          uuid                     DEFAULT gen_random_uuid() NOT NULL,
  user_id     uuid                     NOT NULL,
  code_hash   text                     NOT NULL,
  expires_at  timestamp with time zone NOT NULL,
  attempts    integer                  DEFAULT 0 NOT NULL,
  created_at  timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE public.otp_codes ADD CONSTRAINT otp_codes_pkey PRIMARY KEY (id);

ALTER TABLE public.otp_codes
  ADD CONSTRAINT otp_codes_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles (id) ON DELETE CASCADE;


-- legal_documents: Terms of Service and Privacy Policy per locale
CREATE TABLE public.legal_documents (
  id          uuid                       DEFAULT gen_random_uuid() NOT NULL,
  type        public.legal_document_type NOT NULL,
  locale      text                       NOT NULL,
  content     text                       NOT NULL,
  updated_by  uuid,
  created_at  timestamp with time zone   DEFAULT now() NOT NULL,
  updated_at  timestamp with time zone   DEFAULT now() NOT NULL
);

ALTER TABLE public.legal_documents ADD CONSTRAINT legal_documents_pkey PRIMARY KEY (id);

ALTER TABLE public.legal_documents
  ADD CONSTRAINT legal_documents_type_locale_key UNIQUE (type, locale);

ALTER TABLE public.legal_documents
  ADD CONSTRAINT legal_documents_updated_by_fkey
  FOREIGN KEY (updated_by) REFERENCES public.profiles (id) ON DELETE SET NULL;


-- project_locales: authoritative list of supported locales
CREATE TABLE public.project_locales (
  code        text    PRIMARY KEY,
  label       text    NOT NULL,
  is_default  boolean NOT NULL DEFAULT false,
  sort_order  integer NOT NULL DEFAULT 0,
  created_at  timestamp with time zone NOT NULL DEFAULT now()
);


-- ---------- password_reset_tokens ----------

CREATE TABLE public.password_reset_tokens (
  id          uuid                     DEFAULT gen_random_uuid() NOT NULL,
  user_id     uuid                     NOT NULL,
  token_hash  text                     NOT NULL,
  expires_at  timestamp with time zone NOT NULL,
  used_at     timestamp with time zone,
  request_ip  text,
  created_at  timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.password_reset_tokens ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (id);

ALTER TABLE public.password_reset_tokens
  ADD CONSTRAINT password_reset_tokens_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles (id) ON DELETE CASCADE;


-- ---------- password_history ----------

CREATE TABLE public.password_history (
  id            uuid                     DEFAULT gen_random_uuid() NOT NULL,
  user_id       uuid                     NOT NULL,
  password_hash text                     NOT NULL,
  created_at    timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.password_history ADD CONSTRAINT password_history_pkey PRIMARY KEY (id);

ALTER TABLE public.password_history
  ADD CONSTRAINT password_history_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles (id) ON DELETE CASCADE;

-- ==========================================
-- BILLING V2 TABLES
-- stripe_events: idempotency log for webhook deduplication
-- New columns on subscriptions: scheduled_plan_id, scheduled_interval,
--   scheduled_change_at, billing_interval, grace_period_ends_at
-- ==========================================


-- stripe_events: one row per processed Stripe event id (idempotency guard)
CREATE TABLE public.stripe_events (
  id           text                     NOT NULL,
  processed_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT stripe_events_pkey PRIMARY KEY (id)
);

-- RLS: enable and deny all client access — this table is service-role only
ALTER TABLE public.stripe_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY stripe_events_deny_all ON public.stripe_events
  AS RESTRICTIVE
  TO public
  USING (false)
  WITH CHECK (false);


-- subscriptions: extend with plan-change and grace-period columns
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS billing_interval           public.billing_interval,
  ADD COLUMN IF NOT EXISTS scheduled_plan_id          uuid
    REFERENCES public.plans (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS scheduled_interval         public.billing_interval,
  ADD COLUMN IF NOT EXISTS scheduled_change_at        timestamp with time zone,
  ADD COLUMN IF NOT EXISTS grace_period_ends_at       timestamp with time zone,
  -- pending upgrade: plan change requested, awaiting invoice.paid confirmation
  ADD COLUMN IF NOT EXISTS pending_upgrade_plan_id    uuid
    REFERENCES public.plans (id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS pending_upgrade_invoice_id text;

CREATE INDEX IF NOT EXISTS idx_subscriptions_scheduled_plan
  ON public.subscriptions (scheduled_plan_id)
  WHERE scheduled_plan_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_subscriptions_grace_period
  ON public.subscriptions (grace_period_ends_at)
  WHERE grace_period_ends_at IS NOT NULL;

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS default_stripe_payment_method_id text,
  ADD COLUMN IF NOT EXISTS last_failed_invoice_id          text,
  ADD COLUMN IF NOT EXISTS last_payment_failed_at            timestamp with time zone;

-- ==========================================
-- ENTERPRISE TABLES
-- enterprise_subscriptions: workspace-scoped custom billing agreements
-- ==========================================


-- enterprise_subscriptions: holds custom pricing, terms, and entitlement
-- overrides for a single workspace. Invisible to all other workspaces.
CREATE TABLE public.enterprise_subscriptions (
  id                        uuid                      NOT NULL DEFAULT gen_random_uuid(),
  workspace_id              uuid                      NOT NULL,
  subscription_id           uuid                      NOT NULL,

  -- Negotiated pricing (stored for display; Stripe is source of truth for billing)
  custom_price_monthly      integer,
  custom_price_yearly       integer,
  currency                  text                      NOT NULL DEFAULT 'usd',

  -- Stripe IDs for the custom prices created for this workspace
  stripe_monthly_price_id   text,
  stripe_yearly_price_id    text,

  -- Workspace-specific entitlement overrides — layered on top of base plan
  entitlement_overrides     jsonb                     NOT NULL DEFAULT '{}'::jsonb,

  -- Enterprise metadata
  contract_notes            text,
  assigned_by               uuid,
  assigned_at               timestamp with time zone  NOT NULL DEFAULT now(),

  created_at                timestamp with time zone  NOT NULL DEFAULT now(),
  updated_at                timestamp with time zone  NOT NULL DEFAULT now()
);

ALTER TABLE public.enterprise_subscriptions
  ADD CONSTRAINT enterprise_subscriptions_pkey
  PRIMARY KEY (id);

ALTER TABLE public.enterprise_subscriptions
  ADD CONSTRAINT enterprise_subscriptions_workspace_id_key
  UNIQUE (workspace_id);

ALTER TABLE public.enterprise_subscriptions
  ADD CONSTRAINT enterprise_subscriptions_workspace_id_fkey
  FOREIGN KEY (workspace_id) REFERENCES public.workspaces (id) ON DELETE CASCADE;

ALTER TABLE public.enterprise_subscriptions
  ADD CONSTRAINT enterprise_subscriptions_subscription_id_fkey
  FOREIGN KEY (subscription_id) REFERENCES public.subscriptions (id) ON DELETE CASCADE;

ALTER TABLE public.enterprise_subscriptions
  ADD CONSTRAINT enterprise_subscriptions_assigned_by_fkey
  FOREIGN KEY (assigned_by) REFERENCES public.profiles (id) ON DELETE SET NULL;

ALTER TABLE public.enterprise_subscriptions
  ADD CONSTRAINT enterprise_subscriptions_price_check
  CHECK (
    custom_price_monthly IS NULL OR custom_price_monthly > 0
  );
-- =============================================================================
-- 4. INDEXES
-- =============================================================================

-- ==========================================
-- INDEXES
-- All indexes across all tables.
-- ==========================================


-- ---------- profiles ----------

CREATE UNIQUE INDEX profiles_id_idx
  ON public.profiles USING btree (id);

CREATE INDEX idx_profiles_banned
  ON public.profiles (is_banned)
  WHERE is_banned = true;

CREATE INDEX idx_profiles_deleted
  ON public.profiles (deleted_at)
  WHERE deleted_at IS NOT NULL;

CREATE INDEX idx_profiles_active
  ON public.profiles (id)
  WHERE deleted_at IS NULL;


-- ---------- workspaces ----------

CREATE UNIQUE INDEX workspaces_slug_key
  ON public.workspaces USING btree (slug);

CREATE INDEX idx_workspaces_banned
  ON public.workspaces (is_banned)
  WHERE is_banned = true;


-- ---------- memberships ----------

CREATE INDEX idx_memberships_user
  ON public.memberships USING btree (user_id);

CREATE INDEX idx_memberships_workspace
  ON public.memberships USING btree (workspace_id);

CREATE UNIQUE INDEX memberships_user_id_workspace_id_key
  ON public.memberships USING btree (user_id, workspace_id);


-- ---------- invites ----------

CREATE UNIQUE INDEX idx_invites_token
  ON public.invites USING btree (token);

CREATE INDEX idx_invites_workspace
  ON public.invites USING btree (workspace_id);

CREATE INDEX idx_invites_email_workspace
  ON public.invites USING btree (email, workspace_id);

CREATE INDEX idx_invites_expires_at
  ON public.invites USING btree (expires_at)
  WHERE (status = 'pending');

CREATE UNIQUE INDEX idx_invites_pending_unique
  ON public.invites (email, workspace_id)
  WHERE (status = 'pending');


-- ---------- plans ----------

CREATE UNIQUE INDEX idx_plans_slug
  ON public.plans USING btree (slug);

CREATE INDEX idx_plans_is_active
  ON public.plans USING btree (is_active)
  WHERE (is_active = true);


-- ---------- subscriptions ----------

CREATE INDEX idx_subscriptions_workspace
  ON public.subscriptions USING btree (workspace_id);

CREATE INDEX idx_subscriptions_stripe_subscription_id
  ON public.subscriptions USING btree (stripe_subscription_id);

CREATE UNIQUE INDEX idx_subscriptions_one_active_per_workspace
  ON public.subscriptions (workspace_id)
  WHERE (status IN ('active', 'trialing'));


-- ---------- usage ----------

CREATE INDEX idx_usage_workspace_metric_recorded
  ON public.usage USING btree (workspace_id, metric, recorded_at);

CREATE INDEX idx_usage_subscription
  ON public.usage USING btree (subscription_id);

CREATE UNIQUE INDEX usage_workspace_subscription_metric_period_key
  ON public.usage (workspace_id, subscription_id, metric, period_start)
  NULLS NOT DISTINCT;

CREATE INDEX idx_usage_workspace_metric_period_start
  ON public.usage USING btree (workspace_id, metric, period_start);


-- ---------- usage_events ----------

CREATE INDEX idx_usage_events_workspace_metric_created
  ON public.usage_events USING btree (workspace_id, metric, created_at);

CREATE INDEX idx_usage_events_event_type
  ON public.usage_events USING btree (event_type);


-- ---------- platform_admins ----------

CREATE INDEX idx_platform_admins_role ON public.platform_admins (role);
CREATE INDEX idx_platform_admins_disabled ON public.platform_admins (disabled_at) WHERE disabled_at IS NOT NULL;


-- ---------- platform_admin_invites ----------
-- Requires token_hash column (see tables/admin.sql migration) before this section

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'platform_admin_invites'
      AND column_name = 'token_hash'
  ) THEN
    CREATE UNIQUE INDEX IF NOT EXISTS idx_platform_admin_invites_token_hash
      ON public.platform_admin_invites (token_hash);
  END IF;
END $$;
CREATE INDEX idx_platform_admin_invites_email ON public.platform_admin_invites (email);
CREATE INDEX idx_platform_admin_invites_status ON public.platform_admin_invites (status);


-- ---------- admin_audit_logs ----------

CREATE INDEX idx_audit_logs_admin   ON public.admin_audit_logs (admin_id);
CREATE INDEX idx_audit_logs_target  ON public.admin_audit_logs (target_type, target_id);
CREATE INDEX idx_audit_logs_created ON public.admin_audit_logs (created_at DESC);
CREATE INDEX idx_audit_logs_action  ON public.admin_audit_logs (action);


-- ---------- promo_codes ----------

CREATE INDEX idx_promo_codes_code             ON public.promo_codes (code);
CREATE INDEX idx_promo_codes_is_active        ON public.promo_codes (is_active);
CREATE INDEX idx_promo_codes_referral_owner_user
  ON public.promo_codes (referral_owner_user_id)
  WHERE referral_owner_user_id IS NOT NULL;


-- ---------- promo_code_redemptions ----------

CREATE UNIQUE INDEX idx_promo_redemptions_unique_workspace
  ON public.promo_code_redemptions (promo_code_id, workspace_id);

CREATE INDEX idx_promo_redemptions_workspace  ON public.promo_code_redemptions (workspace_id);
CREATE INDEX idx_promo_redemptions_promo_code ON public.promo_code_redemptions (promo_code_id);


-- ---------- referrals ----------

CREATE INDEX idx_referrals_promo_code_id         ON public.referrals (promo_code_id);
CREATE INDEX idx_referrals_referrer_user_id      ON public.referrals (referrer_user_id);
CREATE INDEX idx_referrals_referrer_workspace_id ON public.referrals (referrer_workspace_id);
CREATE INDEX idx_referrals_status                ON public.referrals (status);
CREATE INDEX idx_referrals_created_at            ON public.referrals (created_at DESC);


-- ---------- otp_codes ----------

CREATE INDEX idx_otp_codes_user_id    ON public.otp_codes (user_id);
CREATE INDEX idx_otp_codes_expires_at ON public.otp_codes (expires_at);


-- ---------- legal_documents ----------

CREATE INDEX idx_legal_documents_type_locale ON public.legal_documents (type, locale);


-- ---------- password_reset_tokens ----------

CREATE UNIQUE INDEX idx_password_reset_tokens_token_hash
  ON public.password_reset_tokens (token_hash);

CREATE INDEX idx_password_reset_tokens_user_id
  ON public.password_reset_tokens (user_id);

CREATE INDEX idx_password_reset_tokens_expires_at
  ON public.password_reset_tokens (expires_at)
  WHERE used_at IS NULL;


-- ---------- password_history ----------

CREATE INDEX idx_password_history_user_id
  ON public.password_history (user_id, created_at DESC);

-- ==========================================
-- INDEXES: ENTERPRISE
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_enterprise_subscriptions_workspace
  ON public.enterprise_subscriptions (workspace_id);

CREATE INDEX IF NOT EXISTS idx_enterprise_subscriptions_subscription
  ON public.enterprise_subscriptions (subscription_id);
-- =============================================================================
-- 5. FUNCTIONS — HELPERS
-- =============================================================================

-- ==========================================
-- HELPER FUNCTIONS
-- Utility functions used across other functions and RLS policies.
-- ==========================================


-- set_updated_at: generic trigger function that stamps updated_at = now()
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- is_platform_admin: active platform admin (not disabled)
CREATE OR REPLACE FUNCTION public.is_platform_admin(p_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.platform_admins
    WHERE user_id = p_user_id
      AND disabled_at IS NULL
  );
$$;


-- get_platform_admin_role: returns role for active admin, null otherwise
CREATE OR REPLACE FUNCTION public.get_platform_admin_role(p_user_id uuid DEFAULT auth.uid())
RETURNS public.platform_admin_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role
  FROM public.platform_admins
  WHERE user_id = p_user_id
    AND disabled_at IS NULL;
$$;


-- require_super_admin: raises if caller is not super_admin
CREATE OR REPLACE FUNCTION public.require_super_admin()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF public.get_platform_admin_role() IS DISTINCT FROM 'super_admin'::public.platform_admin_role THEN
    RAISE EXCEPTION 'FORBIDDEN: super_admin required' USING ERRCODE = 'insufficient_privilege';
  END IF;
END;
$$;


-- require_platform_admin_mutator: active platform_admin or super_admin (not viewer)
CREATE OR REPLACE FUNCTION public.require_platform_admin_mutator()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF public.get_platform_admin_role() IS NULL
     OR public.get_platform_admin_role() = 'platform_viewer'::public.platform_admin_role THEN
    RAISE EXCEPTION 'FORBIDDEN: platform mutation required' USING ERRCODE = 'insufficient_privilege';
  END IF;
END;
$$;


-- admin_write_audit_log: internal helper called by all admin RPCs
CREATE OR REPLACE FUNCTION public.admin_write_audit_log(
  p_admin_id     uuid,
  p_action       text,
  p_target_type  text,
  p_target_id    uuid,
  p_target_label text,
  p_reason       text,
  p_metadata     jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF p_admin_id IS NULL THEN
    RAISE EXCEPTION 'FORBIDDEN: audit actor required';
  END IF;

  INSERT INTO public.admin_audit_logs
    (admin_id, action, target_type, target_id, target_label, reason, metadata)
  VALUES
    (p_admin_id, p_action, p_target_type, p_target_id, p_target_label, p_reason, p_metadata);
END;
$$;


-- purge_workspace: hard-delete a workspace and all FK-cascaded child rows
CREATE OR REPLACE FUNCTION public.purge_workspace(p_workspace_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.workspaces WHERE id = p_workspace_id;
END;
$$;


-- purge_user_data: remove all user-owned rows before profile deletion (hard delete only)
CREATE OR REPLACE FUNCTION public.purge_user_data(
  p_user_id uuid,
  p_email   text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_workspace_id uuid;
BEGIN
  FOR v_workspace_id IN
    SELECT m.workspace_id
    FROM public.memberships m
    WHERE m.user_id = p_user_id
      AND NOT EXISTS (
        SELECT 1
        FROM public.memberships m2
        WHERE m2.workspace_id = m.workspace_id
          AND m2.user_id <> p_user_id
      )
  LOOP
    PERFORM public.purge_workspace(v_workspace_id);
  END LOOP;

  IF p_email IS NOT NULL THEN
    DELETE FROM public.invites
    WHERE lower(email) = lower(p_email);

    DELETE FROM public.platform_admin_invites
    WHERE lower(email) = lower(p_email);
  END IF;

  DELETE FROM public.otp_codes WHERE user_id = p_user_id;

  DELETE FROM public.admin_audit_logs WHERE admin_id = p_user_id;
END;
$$;


-- check_platform_admin_invite_eligible: returns false when email cannot receive a platform admin invite
CREATE OR REPLACE FUNCTION public.check_platform_admin_invite_eligible(p_email text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  v_email := lower(trim(p_email));

  IF EXISTS (
    SELECT 1
    FROM public.platform_admins pa
    JOIN auth.users au ON au.id = pa.user_id
    WHERE lower(au.email) = v_email
      AND pa.disabled_at IS NULL
  ) THEN
    RETURN false;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.platform_admin_invites
    WHERE email = v_email
      AND status = 'pending'::public.invite_status
  ) THEN
    RETURN false;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.memberships m
    JOIN auth.users au ON au.id = m.user_id
    WHERE lower(au.email) = v_email
  ) THEN
    RETURN false;
  END IF;

  RETURN true;
END;
$$;


-- assert_platform_admin_invite_email_eligible: raises when email cannot receive a platform admin invite
CREATE OR REPLACE FUNCTION public.assert_platform_admin_invite_email_eligible(p_email text)
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  v_email := lower(trim(p_email));

  IF EXISTS (
    SELECT 1
    FROM public.platform_admins pa
    JOIN auth.users au ON au.id = pa.user_id
    WHERE lower(au.email) = v_email
      AND pa.disabled_at IS NULL
  ) THEN
    RAISE EXCEPTION 'ALREADY_PLATFORM_ADMIN';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.platform_admin_invites
    WHERE email = v_email
      AND status = 'pending'::public.invite_status
  ) THEN
    RAISE EXCEPTION 'INVITE_ALREADY_PENDING';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.memberships m
    JOIN auth.users au ON au.id = m.user_id
    WHERE lower(au.email) = v_email
  ) THEN
    RAISE EXCEPTION 'TENANT_USER_CANNOT_BECOME_PLATFORM_ADMIN';
  END IF;
END;
$$;

-- ==========================================
-- MEMBERSHIP ACCESS HELPERS
-- SECURITY DEFINER helpers for RLS policies and membership checks.
-- ==========================================


CREATE OR REPLACE FUNCTION public.is_workspace_member(_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships
    WHERE workspace_id = _workspace_id
      AND user_id = auth.uid()
  );
$$;


CREATE OR REPLACE FUNCTION public.is_workspace_owner(_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships
    WHERE workspace_id = _workspace_id
      AND user_id = auth.uid()
      AND role = 'owner'
  );
$$;


CREATE OR REPLACE FUNCTION public.is_workspace_admin_or_owner(_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships
    WHERE workspace_id = _workspace_id
      AND user_id = auth.uid()
      AND role IN ('owner', 'admin')
  );
$$;


CREATE OR REPLACE FUNCTION public.is_admin_or_owner(_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_workspace_admin_or_owner(_workspace_id);
$$;


CREATE OR REPLACE FUNCTION public.get_my_workspace_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT workspace_id
  FROM public.memberships
  WHERE user_id = auth.uid();
$$;


CREATE OR REPLACE FUNCTION public.get_workspace_member_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT m.user_id
  FROM public.memberships m
  WHERE m.workspace_id IN (
    SELECT workspace_id
    FROM public.memberships
    WHERE user_id = auth.uid()
  );
$$;


CREATE OR REPLACE FUNCTION public.can_access_membership(target_membership_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships target
    WHERE target.id = target_membership_id
      AND target.workspace_id IN (
        SELECT workspace_id
        FROM public.memberships
        WHERE user_id = auth.uid()
      )
  );
$$;
-- =============================================================================
-- 6. RLS POLICIES
-- =============================================================================

-- ==========================================
-- RLS POLICIES: CORE
-- profiles, workspaces, memberships
-- ==========================================


-- ---------- profiles ----------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_own
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id AND deleted_at IS NULL);

CREATE POLICY profiles_insert_own
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY profiles_update_own
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id AND deleted_at IS NULL);

CREATE POLICY "members can view profiles in same workspace"
  ON public.profiles
  FOR SELECT
  USING (id IN (SELECT public.get_workspace_member_ids()));

CREATE POLICY "workspace members can view each other profiles"
  ON public.profiles
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND id IN (SELECT public.get_workspace_member_ids())
  );


-- ---------- workspaces ----------

ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users can create workspaces"
  ON public.workspaces
  FOR INSERT
  WITH CHECK (auth.uid() = created_by AND NOT public.is_platform_admin(auth.uid()));

CREATE POLICY "users can view their workspace"
  ON public.workspaces
  FOR SELECT
  USING (id IN (SELECT public.get_my_workspace_ids()));

CREATE POLICY workspaces_select_admin
  ON public.workspaces
  FOR SELECT
  USING (public.is_platform_admin());

CREATE POLICY "workspace members can update workspace"
  ON public.workspaces
  FOR UPDATE
  USING (public.is_workspace_admin_or_owner(id))
  WITH CHECK (public.is_workspace_admin_or_owner(id));

CREATE POLICY "owner can delete workspace"
  ON public.workspaces
  FOR DELETE
  USING (public.is_workspace_owner(id));


-- ---------- memberships ----------

ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users can create memberships"
  ON public.memberships
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND NOT public.is_platform_admin(auth.uid()));

CREATE POLICY "admin or owner can add members"
  ON public.memberships
  FOR INSERT
  WITH CHECK (public.is_workspace_admin_or_owner(workspace_id));

CREATE POLICY "members can view same workspace members"
  ON public.memberships
  FOR SELECT
  USING (workspace_id IN (SELECT public.get_my_workspace_ids()));

CREATE POLICY "only owner can update roles"
  ON public.memberships
  FOR UPDATE
  USING (public.is_workspace_owner(workspace_id))
  WITH CHECK (public.is_workspace_owner(workspace_id));

CREATE POLICY "members can leave or be removed"
  ON public.memberships
  FOR DELETE
  USING (
    user_id = auth.uid()
    OR public.is_workspace_admin_or_owner(workspace_id)
  );

-- ==========================================
-- RLS POLICIES: INVITES
-- ==========================================

ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY invites_select_members
  ON public.invites
  FOR SELECT
  USING (workspace_id IN (SELECT public.get_my_workspace_ids()));

CREATE POLICY invites_insert_admins
  ON public.invites
  FOR INSERT
  WITH CHECK (public.is_workspace_admin_or_owner(invites.workspace_id));

CREATE POLICY invites_update_admins
  ON public.invites
  FOR UPDATE
  USING (public.is_workspace_admin_or_owner(workspace_id));

-- ==========================================
-- RLS POLICIES: BILLING
-- plans, subscriptions, usage, usage_events, billing_settings, promo_codes, promo_code_redemptions, referrals
-- ==========================================


-- ---------- plans ----------

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY plans_select_authenticated
  ON public.plans
  FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

CREATE POLICY plans_select_admin
  ON public.plans
  FOR SELECT
  USING (public.is_platform_admin());

CREATE POLICY plans_insert_admin
  ON public.plans
  FOR INSERT
  WITH CHECK (public.get_platform_admin_role() = 'super_admin'::public.platform_admin_role);

CREATE POLICY plans_update_admin
  ON public.plans
  FOR UPDATE
  USING (public.get_platform_admin_role() = 'super_admin'::public.platform_admin_role);

CREATE POLICY plans_delete_admin
  ON public.plans
  FOR DELETE
  USING (public.get_platform_admin_role() = 'super_admin'::public.platform_admin_role);


-- ---------- subscriptions ----------

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY subscriptions_select_members
  ON public.subscriptions
  FOR SELECT
  USING (
    workspace_id IN (SELECT public.get_my_workspace_ids())
  );

CREATE POLICY subscriptions_select_admin
  ON public.subscriptions
  FOR SELECT
  USING (public.is_platform_admin());


-- ---------- usage ----------

ALTER TABLE public.usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY usage_select_members
  ON public.usage
  FOR SELECT
  USING (
    workspace_id IN (SELECT public.get_my_workspace_ids())
  );


-- ---------- usage_events ----------

ALTER TABLE public.usage_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY usage_events_select_members
  ON public.usage_events
  FOR SELECT
  USING (
    workspace_id IN (SELECT public.get_my_workspace_ids())
  );


-- ---------- billing_settings ----------

ALTER TABLE public.billing_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY billing_settings_select_authenticated
  ON public.billing_settings
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY billing_settings_select_admin
  ON public.billing_settings
  FOR SELECT
  USING (public.is_platform_admin(auth.uid()));

CREATE POLICY billing_settings_update_admin
  ON public.billing_settings
  FOR UPDATE
  USING (public.get_platform_admin_role(auth.uid()) = 'super_admin'::public.platform_admin_role)
  WITH CHECK (public.get_platform_admin_role(auth.uid()) = 'super_admin'::public.platform_admin_role);

CREATE POLICY billing_settings_insert_admin
  ON public.billing_settings
  FOR INSERT
  WITH CHECK (public.get_platform_admin_role(auth.uid()) = 'super_admin'::public.platform_admin_role);


-- ---------- promo_codes ----------

ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY promo_codes_select_authenticated
  ON public.promo_codes
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY promo_codes_select_admin
  ON public.promo_codes
  FOR SELECT
  USING (public.is_platform_admin());

CREATE POLICY promo_codes_insert_admin
  ON public.promo_codes
  FOR INSERT
  WITH CHECK (
    public.get_platform_admin_role() IN (
      'super_admin'::public.platform_admin_role,
      'platform_admin'::public.platform_admin_role
    )
  );

CREATE POLICY promo_codes_update_admin
  ON public.promo_codes
  FOR UPDATE
  USING (
    public.get_platform_admin_role() IN (
      'super_admin'::public.platform_admin_role,
      'platform_admin'::public.platform_admin_role
    )
  );

CREATE POLICY promo_codes_delete_admin
  ON public.promo_codes
  FOR DELETE
  USING (
    public.get_platform_admin_role() IN (
      'super_admin'::public.platform_admin_role,
      'platform_admin'::public.platform_admin_role
    )
  );


-- ---------- promo_code_redemptions ----------

ALTER TABLE public.promo_code_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY promo_redemptions_select_members
  ON public.promo_code_redemptions
  FOR SELECT
  USING (
    workspace_id IN (SELECT public.get_my_workspace_ids())
  );


-- ---------- referrals ----------

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY referrals_select_admin
  ON public.referrals
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.platform_admins WHERE user_id = auth.uid()
    )
  );

-- ==========================================
-- RLS POLICIES: ADMIN
-- platform_admins, admin_audit_logs
-- ==========================================


-- ---------- platform_admins ----------

ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY platform_admins_select
  ON public.platform_admins
  FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY platform_admins_insert
  ON public.platform_admins
  FOR INSERT
  WITH CHECK (public.is_platform_admin(auth.uid()));

CREATE POLICY platform_admins_delete
  ON public.platform_admins
  FOR DELETE
  USING (public.is_platform_admin(auth.uid()));


-- ---------- platform_admin_invites ----------

ALTER TABLE public.platform_admin_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY platform_admin_invites_select_super
  ON public.platform_admin_invites
  FOR SELECT
  USING (public.get_platform_admin_role(auth.uid()) = 'super_admin'::public.platform_admin_role);

CREATE POLICY platform_admin_invites_insert_super
  ON public.platform_admin_invites
  FOR INSERT
  WITH CHECK (public.get_platform_admin_role(auth.uid()) = 'super_admin'::public.platform_admin_role);

CREATE POLICY platform_admin_invites_update_super
  ON public.platform_admin_invites
  FOR UPDATE
  USING (public.get_platform_admin_role(auth.uid()) = 'super_admin'::public.platform_admin_role);


-- ---------- admin_audit_logs ----------

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY audit_logs_select
  ON public.admin_audit_logs
  FOR SELECT
  USING (public.is_platform_admin(auth.uid()));

-- ==========================================
-- RLS POLICIES: AUTH & SECURITY
-- otp_codes, legal_documents, project_locales
-- ==========================================


-- ---------- otp_codes ----------

ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;
-- No user-facing policies: accessed exclusively via service-role client.


-- ---------- legal_documents ----------

ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY legal_documents_select_public
  ON public.legal_documents
  FOR SELECT
  USING (true);


-- ---------- project_locales ----------

ALTER TABLE public.project_locales ENABLE ROW LEVEL SECURITY;

CREATE POLICY project_locales_select_authenticated
  ON public.project_locales
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY project_locales_admin_all
  ON public.project_locales
  FOR ALL
  USING (public.get_platform_admin_role() = 'super_admin'::public.platform_admin_role)
  WITH CHECK (public.get_platform_admin_role() = 'super_admin'::public.platform_admin_role);


-- ---------- password_reset_tokens ----------

ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;


-- ---------- password_history ----------

ALTER TABLE public.password_history ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- RLS POLICIES: ENTERPRISE
-- enterprise_subscriptions: workspace-isolated, admin-managed
-- ==========================================


ALTER TABLE public.enterprise_subscriptions ENABLE ROW LEVEL SECURITY;

-- Workspace members can only read their OWN enterprise subscription.
-- They cannot discover or enumerate any other workspace's enterprise record.
CREATE POLICY enterprise_subscriptions_select_members
  ON public.enterprise_subscriptions
  FOR SELECT
  USING (
    workspace_id IN (SELECT public.get_my_workspace_ids())
  );

-- Only platform admins can create, update, or delete enterprise subscriptions.
CREATE POLICY enterprise_subscriptions_insert_admin
  ON public.enterprise_subscriptions
  FOR INSERT
  WITH CHECK (public.is_platform_admin());

CREATE POLICY enterprise_subscriptions_update_admin
  ON public.enterprise_subscriptions
  FOR UPDATE
  USING (public.is_platform_admin());

CREATE POLICY enterprise_subscriptions_delete_admin
  ON public.enterprise_subscriptions
  FOR DELETE
  USING (public.is_platform_admin());
-- =============================================================================
-- 7. FUNCTIONS — DOMAIN
-- =============================================================================

-- ==========================================
-- WORKSPACE FUNCTIONS
-- create_workspace, invite_member, delete_workspace
-- ==========================================


-- create_workspace: atomically creates a workspace and assigns caller as owner
CREATE OR REPLACE FUNCTION public.create_workspace(workspace_name text, workspace_slug text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
declare
  new_workspace_id uuid;
begin
  IF public.is_platform_admin(auth.uid()) THEN
    RAISE EXCEPTION 'PLATFORM_ADMIN_CANNOT_CREATE_WORKSPACE';
  END IF;

  insert into workspaces (name, slug, created_by)
  values (workspace_name, workspace_slug, auth.uid())
  returning id into new_workspace_id;

  insert into memberships (user_id, workspace_id, role)
  values (auth.uid(), new_workspace_id, 'owner');

  return new_workspace_id;
end;
$$;


-- invite_member: looks up a profile by email and adds them to a workspace
CREATE OR REPLACE FUNCTION public.invite_member(
  p_workspace_id uuid,
  p_email        text,
  p_role         text DEFAULT 'member'
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
declare
  v_caller_role text;
  v_profile_id  uuid;
begin
  select role into v_caller_role
  from public.memberships
  where user_id = auth.uid()
    and workspace_id = p_workspace_id;

  if v_caller_role is null or v_caller_role not in ('owner', 'admin') then
    raise exception 'Forbidden: only owners and admins can invite members';
  end if;

  if p_role = 'owner' and v_caller_role != 'owner' then
    raise exception 'Forbidden: only owners can assign the owner role';
  end if;

  select id into v_profile_id
  from public.profiles
  where email = p_email;

  if v_profile_id is null then
    raise exception 'User not found: no account with that email address';
  end if;

  IF public.is_platform_admin(v_profile_id) THEN
    RAISE EXCEPTION 'PLATFORM_ADMIN_CANNOT_JOIN_WORKSPACE';
  END IF;

  insert into public.memberships (user_id, workspace_id, role)
  values (v_profile_id, p_workspace_id, p_role)
  on conflict (user_id, workspace_id) do nothing;

  return v_profile_id;
end;
$$;


-- delete_workspace: hard-deletes a workspace; caller must be owner
CREATE OR REPLACE FUNCTION public.delete_workspace(p_workspace_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
declare
  v_caller_role text;
begin
  select role into v_caller_role
  from public.memberships
  where user_id = auth.uid()
    and workspace_id = p_workspace_id;

  if v_caller_role is null or v_caller_role != 'owner' then
    raise exception 'Forbidden: only the workspace owner can delete it';
  end if;

  perform public.purge_workspace(p_workspace_id);
end;
$$;

-- ==========================================
-- INVITE FUNCTIONS
-- create_invite, accept_invite, revoke_invite, resend_invite,
-- delete_invite, cleanup_expired_invites, get_invite_by_token
-- ==========================================


-- create_invite: creates an invite with role-cap and duplicate guards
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
declare
  v_caller_role  text;
  v_email        text;
  v_invite_id    uuid;
begin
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


-- accept_invite: validates and accepts an invite token atomically
CREATE OR REPLACE FUNCTION public.accept_invite(p_token text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
declare
  v_invite        public.invites;
  v_caller_email  text;
begin
  IF public.is_platform_admin(auth.uid()) THEN
    RAISE EXCEPTION 'PLATFORM_ADMIN_CANNOT_JOIN_WORKSPACE';
  END IF;

  SELECT * INTO v_invite
  FROM public.invites
  WHERE token = p_token
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  IF v_invite.status = 'accepted' THEN
    RAISE EXCEPTION 'INVITE_ALREADY_ACCEPTED';
  END IF;

  IF v_invite.status = 'revoked' THEN
    RAISE EXCEPTION 'INVITE_REVOKED';
  END IF;

  IF v_invite.status = 'expired' THEN
    RAISE EXCEPTION 'INVITE_EXPIRED';
  END IF;

  IF v_invite.expires_at < now() THEN
    UPDATE public.invites
    SET status = 'expired', updated_at = now()
    WHERE id = v_invite.id;
    RAISE EXCEPTION 'INVITE_EXPIRED';
  END IF;

  SELECT lower(email) INTO v_caller_email
  FROM public.profiles
  WHERE id = auth.uid();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND';
  END IF;

  IF v_caller_email <> v_invite.email THEN
    RAISE EXCEPTION 'EMAIL_MISMATCH';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.memberships
    WHERE user_id = auth.uid() AND workspace_id = v_invite.workspace_id
  ) THEN
    UPDATE public.invites
    SET status      = 'accepted',
        accepted_at = now(),
        accepted_by = auth.uid(),
        updated_at  = now()
    WHERE id = v_invite.id;
    RAISE EXCEPTION 'ALREADY_MEMBER';
  END IF;

  INSERT INTO public.memberships (user_id, workspace_id, role)
  VALUES (auth.uid(), v_invite.workspace_id, v_invite.role::text);

  UPDATE public.invites
  SET status      = 'accepted',
      accepted_at = now(),
      accepted_by = auth.uid(),
      updated_at  = now()
  WHERE id = v_invite.id;
END;
$$;


-- revoke_invite: revokes a pending invite (caller must be admin/owner or inviter)
CREATE OR REPLACE FUNCTION public.revoke_invite(p_invite_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
declare
  v_invite       public.invites;
  v_caller_role  text;
begin
  SELECT * INTO v_invite
  FROM public.invites
  WHERE id = p_invite_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  SELECT role INTO v_caller_role
  FROM public.memberships
  WHERE user_id = auth.uid() AND workspace_id = v_invite.workspace_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  IF v_caller_role NOT IN ('owner', 'admin') AND v_invite.invited_by <> auth.uid() THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  IF v_invite.status <> 'pending' THEN
    RAISE EXCEPTION 'INVITE_NOT_PENDING: cannot revoke a % invite', v_invite.status;
  END IF;

  UPDATE public.invites
  SET status     = 'revoked',
      revoked_at = now(),
      revoked_by = auth.uid(),
      updated_at = now()
  WHERE id = p_invite_id;
END;
$$;


-- resend_invite: rotates token and resets expiry; re-opens expired invites
CREATE OR REPLACE FUNCTION public.resend_invite(
  p_invite_id  uuid,
  p_new_token  text,
  p_expires_at timestamp with time zone
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
declare
  v_invite       public.invites;
  v_caller_role  text;
begin
  SELECT * INTO v_invite
  FROM public.invites
  WHERE id = p_invite_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  SELECT role INTO v_caller_role
  FROM public.memberships
  WHERE user_id = auth.uid() AND workspace_id = v_invite.workspace_id;

  IF NOT FOUND OR v_caller_role NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  IF v_invite.status = 'accepted' THEN
    RAISE EXCEPTION 'INVITE_ALREADY_ACCEPTED';
  END IF;

  IF v_invite.status = 'revoked' THEN
    RAISE EXCEPTION 'INVITE_REVOKED: cannot resend a revoked invite';
  END IF;

  UPDATE public.invites
  SET token      = p_new_token,
      expires_at = p_expires_at,
      status     = 'pending',
      invited_by = auth.uid(),
      updated_at = now()
  WHERE id = p_invite_id;
END;
$$;


-- delete_invite: permanently removes an archived invite (workspace owner only)
CREATE OR REPLACE FUNCTION public.delete_invite(p_invite_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
declare
  v_invite       public.invites;
  v_caller_role  text;
begin
  SELECT * INTO v_invite
  FROM public.invites
  WHERE id = p_invite_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  SELECT role INTO v_caller_role
  FROM public.memberships
  WHERE user_id = auth.uid() AND workspace_id = v_invite.workspace_id;

  IF NOT FOUND OR v_caller_role <> 'owner' THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  IF v_invite.status = 'pending' AND v_invite.expires_at >= now() THEN
    RAISE EXCEPTION 'INVITE_NOT_ARCHIVED: cannot delete a pending invite';
  END IF;

  DELETE FROM public.invites WHERE id = p_invite_id;
END;
$$;


-- cleanup_expired_invites: idempotent batch update of stale pending invites
CREATE OR REPLACE FUNCTION public.cleanup_expired_invites()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
declare
  affected integer;
begin
  UPDATE public.invites
  SET status     = 'expired',
      updated_at = now()
  WHERE status = 'pending'
    AND expires_at < now();

  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected;
END;
$$;


-- get_invite_by_token: SECURITY DEFINER read for pre-membership token validation
CREATE OR REPLACE FUNCTION public.get_invite_by_token(p_token text)
RETURNS TABLE (
  id           uuid,
  email        text,
  role         public.invite_role,
  workspace_id uuid,
  token        text,
  status       public.invite_status,
  invited_by   uuid,
  accepted_at  timestamp with time zone,
  accepted_by  uuid,
  revoked_at   timestamp with time zone,
  revoked_by   uuid,
  expires_at   timestamp with time zone,
  created_at   timestamp with time zone,
  updated_at   timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
begin
  RETURN QUERY
  SELECT
    i.id, i.email, i.role, i.workspace_id, i.token, i.status,
    i.invited_by, i.accepted_at, i.accepted_by,
    i.revoked_at, i.revoked_by,
    i.expires_at, i.created_at, i.updated_at
  FROM public.invites i
  WHERE i.token = p_token;
END;
$$;

-- ==========================================
-- ADMIN USER FUNCTIONS
-- admin_list_users, admin_get_user_detail, admin_get_stats,
-- admin_ban_user, admin_unban_user,
-- admin_soft_delete_user, admin_restore_user,
-- admin_hard_delete_user, admin_delete_user (shim)
-- ==========================================


-- admin_get_stats: platform-wide aggregate metrics
CREATE OR REPLACE FUNCTION public.admin_get_stats()
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total_users',         (SELECT COUNT(*) FROM public.profiles),
    'total_workspaces',    (SELECT COUNT(*) FROM public.workspaces),
    'total_memberships',   (SELECT COUNT(*) FROM public.memberships),
    'active_subscriptions',(SELECT COUNT(*) FROM public.subscriptions WHERE status IN ('active'::public.subscription_status, 'trialing'::public.subscription_status)),
    'past_due',            (SELECT COUNT(*) FROM public.subscriptions WHERE status = 'past_due'::public.subscription_status),
    'total_invites_sent',  (SELECT COUNT(*) FROM public.invites),
    'pending_invites',     (SELECT COUNT(*) FROM public.invites WHERE status = 'pending'::public.invite_status)
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_list_users: paginated list from auth.users with profile enrichment

-- admin_list_users (3-arg overload)
CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_limit  int  DEFAULT 50,
  p_offset int  DEFAULT 0,
  p_search text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.profiles p
      WHERE p_search IS NULL
         OR p.email ILIKE '%' || p_search || '%'
         OR p.full_name ILIKE '%' || p_search || '%'
    ),
    'users', (
      SELECT json_agg(u)
      FROM (
        SELECT
          p.id,
          p.email,
          p.full_name,
          p.avatar_url,
          p.created_at,
          COUNT(DISTINCT m.workspace_id) AS workspace_count,
          CASE WHEN pa.user_id IS NOT NULL THEN true ELSE false END AS is_admin
        FROM public.profiles p
        LEFT JOIN public.memberships m ON m.user_id = p.id
        LEFT JOIN public.platform_admins pa ON pa.user_id = p.id
        WHERE p_search IS NULL
           OR p.email ILIKE '%' || p_search || '%'
           OR p.full_name ILIKE '%' || p_search || '%'
        GROUP BY p.id, p.email, p.full_name, p.avatar_url, p.created_at, pa.user_id
        ORDER BY p.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) u
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_list_users (4-arg overload)
CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_limit           int     DEFAULT 50,
  p_offset          int     DEFAULT 0,
  p_search          text    DEFAULT NULL,
  p_include_deleted boolean DEFAULT false
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.profiles p
      WHERE (p_include_deleted OR p.deleted_at IS NULL)
        AND (
          p_search IS NULL
          OR p.email ILIKE '%' || p_search || '%'
          OR p.full_name ILIKE '%' || p_search || '%'
        )
    ),
    'users', (
      SELECT json_agg(u)
      FROM (
        SELECT
          p.id,
          p.email,
          p.full_name,
          p.avatar_url,
          p.created_at,
          p.deleted_at,
          p.is_banned,
          p.ban_reason,
          COUNT(DISTINCT m.workspace_id) AS workspace_count,
          CASE WHEN pa.user_id IS NOT NULL THEN true ELSE false END AS is_admin
        FROM public.profiles p
        LEFT JOIN public.memberships m ON m.user_id = p.id
        LEFT JOIN public.platform_admins pa ON pa.user_id = p.id
        WHERE (p_include_deleted OR p.deleted_at IS NULL)
          AND (
            p_search IS NULL
            OR p.email ILIKE '%' || p_search || '%'
            OR p.full_name ILIKE '%' || p_search || '%'
          )
        GROUP BY p.id, p.email, p.full_name, p.avatar_url, p.created_at,
                 p.deleted_at, p.is_banned, p.ban_reason, pa.user_id
        ORDER BY p.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) u
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_list_users (5-arg overload)
CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_limit           int     DEFAULT 50,
  p_offset          int     DEFAULT 0,
  p_search          text    DEFAULT NULL,
  p_include_deleted boolean DEFAULT false,
  p_admins_only     boolean DEFAULT false
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM auth.users au
      LEFT JOIN public.profiles p   ON p.id = au.id
      LEFT JOIN public.platform_admins pa ON pa.user_id = au.id AND pa.disabled_at IS NULL
      WHERE (p.id IS NULL OR p_include_deleted OR p.deleted_at IS NULL)
        AND (NOT p_admins_only OR pa.user_id IS NOT NULL)
        AND (
          p_search IS NULL
          OR COALESCE(p.email, au.email) ILIKE '%' || p_search || '%'
          OR p.full_name ILIKE '%' || p_search || '%'
        )
    ),
    'users', (
      SELECT json_agg(u)
      FROM (
        SELECT
          au.id,
          COALESCE(p.email, au.email)                                    AS email,
          p.full_name,
          p.avatar_url,
          COALESCE(p.created_at, au.created_at)                          AS created_at,
          p.deleted_at,
          COALESCE(p.is_banned, false)                                   AS is_banned,
          p.ban_reason,
          COUNT(DISTINCT m.workspace_id)                                 AS workspace_count,
          (pa.user_id IS NOT NULL)                                       AS is_admin,
          (p.id IS NOT NULL)                                             AS has_profile,
          COALESCE(
            NULLIF(
              ARRAY(
                SELECT DISTINCT i.provider
                FROM auth.identities i
                WHERE i.user_id = au.id
                ORDER BY i.provider
              ),
              '{}'::text[]
            ),
            ARRAY[COALESCE(au.raw_app_meta_data->>'provider', 'email')]
          )                                                              AS auth_providers
        FROM auth.users au
        LEFT JOIN public.profiles p   ON p.id = au.id
        LEFT JOIN public.memberships m ON m.user_id = au.id
        LEFT JOIN public.platform_admins pa ON pa.user_id = au.id AND pa.disabled_at IS NULL
        WHERE (p.id IS NULL OR p_include_deleted OR p.deleted_at IS NULL)
          AND (NOT p_admins_only OR pa.user_id IS NOT NULL)
          AND (
            p_search IS NULL
            OR COALESCE(p.email, au.email) ILIKE '%' || p_search || '%'
            OR p.full_name ILIKE '%' || p_search || '%'
          )
        GROUP BY au.id, p.id, p.email, p.full_name, p.avatar_url,
                 p.created_at, au.created_at, p.deleted_at,
                 p.is_banned, p.ban_reason, pa.user_id,
                 au.raw_app_meta_data
        ORDER BY COALESCE(p.created_at, au.created_at) DESC
        LIMIT p_limit OFFSET p_offset
      ) u
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_get_user_detail: full user detail with auth fallback for profile-less accounts
CREATE OR REPLACE FUNCTION public.admin_get_user_detail(p_user_id uuid)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'profile', (
      SELECT json_build_object(
        'id',         COALESCE(p.id::text, au.id::text),
        'email',      COALESCE(p.email, au.email),
        'full_name',  p.full_name,
        'avatar_url', p.avatar_url,
        'created_at', COALESCE(p.created_at, au.created_at),
        'deleted_at', p.deleted_at,
        'is_banned',  COALESCE(p.is_banned, false),
        'ban_reason', p.ban_reason
      )
      FROM auth.users au
      LEFT JOIN public.profiles p ON p.id = au.id
      WHERE au.id = p_user_id
    ),
    'workspaces', (
      SELECT json_agg(ws)
      FROM (
        SELECT
          w.id,
          w.name,
          w.slug,
          m.role,
          m.created_at AS joined_at
        FROM public.memberships m
        JOIN public.workspaces w ON w.id = m.workspace_id
        WHERE m.user_id = p_user_id
        ORDER BY m.created_at ASC
      ) ws
    ),
    'is_admin', (SELECT public.is_platform_admin(p_user_id))
  ) INTO result;

  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_user_detail(uuid) TO authenticated;


-- admin_ban_user: sets is_banned = true; creates profile stub for profile-less users
CREATE OR REPLACE FUNCTION public.admin_ban_user(
  p_user_id uuid,
  p_reason  text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT COALESCE(p.email, au.email) INTO v_email
  FROM auth.users au
  LEFT JOIN public.profiles p ON p.id = au.id
  WHERE au.id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  IF public.is_platform_admin(p_user_id) THEN
    RAISE EXCEPTION 'CANNOT_MODIFY_PLATFORM_ADMIN';
  END IF;

  INSERT INTO public.profiles (id, email)
  VALUES (p_user_id, v_email)
  ON CONFLICT (id) DO NOTHING;

  UPDATE public.profiles
  SET is_banned  = true,
      banned_at  = now(),
      banned_by  = auth.uid(),
      ban_reason = p_reason
  WHERE id = p_user_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(), 'ban_user', 'user', p_user_id, v_email, p_reason
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_ban_user(uuid, text) TO authenticated;


-- admin_unban_user: clears ban fields
CREATE OR REPLACE FUNCTION public.admin_unban_user(
  p_user_id uuid,
  p_reason  text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT COALESCE(p.email, au.email) INTO v_email
  FROM auth.users au
  LEFT JOIN public.profiles p ON p.id = au.id
  WHERE au.id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  UPDATE public.profiles
  SET is_banned  = false,
      banned_at  = NULL,
      banned_by  = NULL,
      ban_reason = NULL
  WHERE id = p_user_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(), 'unban_user', 'user', p_user_id, v_email, p_reason
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_unban_user(uuid, text) TO authenticated;


-- admin_soft_delete_user: sets deleted_at; creates profile stub if missing
CREATE OR REPLACE FUNCTION public.admin_soft_delete_user(
  p_user_id uuid,
  p_reason  text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  IF p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Cannot delete your own account';
  END IF;

  IF public.is_platform_admin(p_user_id) THEN
    RAISE EXCEPTION 'CANNOT_MODIFY_PLATFORM_ADMIN';
  END IF;

  SELECT COALESCE(p.email, au.email) INTO v_email
  FROM auth.users au
  LEFT JOIN public.profiles p ON p.id = au.id
  WHERE au.id = p_user_id
    AND (p.deleted_at IS NULL OR p.id IS NULL);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'USER_NOT_FOUND_OR_ALREADY_DELETED';
  END IF;

  INSERT INTO public.profiles (id, email)
  VALUES (p_user_id, v_email)
  ON CONFLICT (id) DO NOTHING;

  UPDATE public.profiles
  SET deleted_at = now()
  WHERE id = p_user_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(), 'soft_delete_user', 'user', p_user_id, v_email, p_reason,
    jsonb_build_object('deleted_at', now())
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_soft_delete_user(uuid, text) TO authenticated;


-- admin_restore_user: clears deleted_at, restoring full access
CREATE OR REPLACE FUNCTION public.admin_restore_user(
  p_user_id uuid,
  p_reason  text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_email text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT email INTO v_email
  FROM public.profiles
  WHERE id = p_user_id AND deleted_at IS NOT NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found or not in a deleted state';
  END IF;

  UPDATE public.profiles
  SET deleted_at = NULL
  WHERE id = p_user_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(), 'restore_user', 'user', p_user_id, v_email, p_reason
  );
END;
$$;


-- admin_hard_delete_user: permanent purge via purge_user_data; auth.users deleted by caller
CREATE OR REPLACE FUNCTION public.admin_hard_delete_user(
  p_user_id uuid,
  p_reason  text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  IF p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Cannot delete your own account';
  END IF;

  IF public.is_platform_admin(p_user_id) THEN
    RAISE EXCEPTION 'CANNOT_MODIFY_PLATFORM_ADMIN';
  END IF;

  SELECT COALESCE(p.email, au.email) INTO v_email
  FROM auth.users au
  LEFT JOIN public.profiles p ON p.id = au.id
  WHERE au.id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  PERFORM public.admin_write_audit_log(
    auth.uid(), 'hard_delete_user', 'user', p_user_id, v_email, p_reason,
    jsonb_build_object('was_soft_deleted', (
      SELECT deleted_at IS NOT NULL FROM public.profiles WHERE id = p_user_id
    ))
  );

  PERFORM public.purge_user_data(p_user_id, v_email);

  DELETE FROM public.profiles WHERE id = p_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_hard_delete_user(uuid, text) TO authenticated;


-- admin_delete_user: backwards-compatibility shim → delegates to admin_hard_delete_user
CREATE OR REPLACE FUNCTION public.admin_delete_user(
  p_user_id uuid,
  p_reason  text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  PERFORM public.admin_hard_delete_user(p_user_id, p_reason);
END;
$$;

-- ==========================================
-- ADMIN WORKSPACE FUNCTIONS
-- admin_list_workspaces, admin_get_workspace_detail,
-- admin_ban_workspace, admin_unban_workspace, admin_delete_workspace,
-- admin_add_workspace_member, admin_remove_workspace_member,
-- admin_change_workspace_member_role
-- ==========================================


-- admin_list_workspaces: paginated list with member count and subscription info
CREATE OR REPLACE FUNCTION public.admin_list_workspaces(
  p_limit  int  DEFAULT 50,
  p_offset int  DEFAULT 0,
  p_search text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.workspaces w
      WHERE p_search IS NULL
         OR w.name ILIKE '%' || p_search || '%'
         OR w.slug ILIKE '%' || p_search || '%'
    ),
    'workspaces', (
      SELECT json_agg(ws)
      FROM (
        SELECT
          w.id,
          w.name,
          w.slug,
          w.created_at,
          w.is_banned,
          w.ban_reason,
          COUNT(DISTINCT m.user_id) AS member_count,
          sub.status AS subscription_status,
          sub.stripe_customer_id,
          sub.current_period_end,
          pl.name AS plan_name,
          pl.price_amount,
          pl.currency,
          pl.interval AS plan_interval
        FROM public.workspaces w
        LEFT JOIN public.memberships m ON m.workspace_id = w.id
        LEFT JOIN public.subscriptions sub ON sub.workspace_id = w.id AND sub.status IN ('active'::public.subscription_status,'trialing'::public.subscription_status,'past_due'::public.subscription_status)
        LEFT JOIN public.plans pl ON pl.id = sub.plan_id
        WHERE p_search IS NULL
           OR w.name ILIKE '%' || p_search || '%'
           OR w.slug ILIKE '%' || p_search || '%'
        GROUP BY w.id, w.name, w.slug, w.created_at, w.is_banned, w.ban_reason, sub.status, sub.stripe_customer_id, sub.current_period_end, pl.name, pl.price_amount, pl.currency, pl.interval
        ORDER BY w.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) ws
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_get_workspace_detail: full workspace detail including members, subscription, invites
CREATE OR REPLACE FUNCTION public.admin_get_workspace_detail(p_workspace_id uuid)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'workspace', (
      SELECT row_to_json(w) FROM public.workspaces w WHERE w.id = p_workspace_id
    ),
    'members', (
      SELECT json_agg(mem)
      FROM (
        SELECT
          m.id,
          m.role,
          m.created_at,
          pr.id AS user_id,
          pr.email,
          pr.full_name,
          pr.avatar_url
        FROM public.memberships m
        JOIN public.profiles pr ON pr.id = m.user_id
        WHERE m.workspace_id = p_workspace_id
        ORDER BY m.created_at ASC
      ) mem
    ),
    'subscription', (
      SELECT row_to_json(s)
      FROM public.subscriptions s
      WHERE s.workspace_id = p_workspace_id
        AND s.status IN ('active'::public.subscription_status,'trialing'::public.subscription_status,'past_due'::public.subscription_status)
      LIMIT 1
    ),
    'invites', (
      SELECT json_agg(inv)
      FROM (
        SELECT i.id, i.email, i.role, i.status, i.created_at, i.expires_at
        FROM public.invites i
        WHERE i.workspace_id = p_workspace_id
        ORDER BY i.created_at DESC
        LIMIT 20
      ) inv
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_ban_workspace
CREATE OR REPLACE FUNCTION public.admin_ban_workspace(
  p_workspace_id uuid,
  p_reason       text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_name text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT name INTO v_name FROM public.workspaces WHERE id = p_workspace_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace not found';
  END IF;

  UPDATE public.workspaces
  SET is_banned  = true,
      banned_at  = now(),
      banned_by  = auth.uid(),
      ban_reason = p_reason
  WHERE id = p_workspace_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(), 'ban_workspace', 'workspace', p_workspace_id, v_name, p_reason
  );
END;
$$;


-- admin_unban_workspace
CREATE OR REPLACE FUNCTION public.admin_unban_workspace(
  p_workspace_id uuid,
  p_reason       text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_name text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT name INTO v_name FROM public.workspaces WHERE id = p_workspace_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace not found';
  END IF;

  UPDATE public.workspaces
  SET is_banned  = false,
      banned_at  = NULL,
      banned_by  = NULL,
      ban_reason = NULL
  WHERE id = p_workspace_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(), 'unban_workspace', 'workspace', p_workspace_id, v_name, p_reason
  );
END;
$$;


-- admin_delete_workspace: hard delete with audit log
CREATE OR REPLACE FUNCTION public.admin_delete_workspace(
  p_workspace_id uuid,
  p_reason       text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_name text;
BEGIN
  PERFORM public.require_super_admin();

  SELECT name INTO v_name FROM public.workspaces WHERE id = p_workspace_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace not found';
  END IF;

  PERFORM public.admin_write_audit_log(
    auth.uid(), 'delete_workspace', 'workspace', p_workspace_id, v_name, p_reason
  );

  PERFORM public.purge_workspace(p_workspace_id);
END;
$$;


-- admin_add_workspace_member: adds user to workspace with given role

-- admin_add_workspace_member (4-arg overload)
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


-- admin_add_workspace_member (3-arg overload)
CREATE OR REPLACE FUNCTION public.admin_add_workspace_member(
  p_workspace_id uuid,
  p_user_id      uuid,
  p_role         text DEFAULT 'member'
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN public.admin_add_workspace_member(p_workspace_id, p_user_id, p_role, NULL);
END;
$$;


-- admin_remove_workspace_member: removes membership; prevents removing sole owner

-- admin_remove_workspace_member (3-arg overload)
CREATE OR REPLACE FUNCTION public.admin_remove_workspace_member(
  p_workspace_id  uuid,
  p_membership_id uuid,
  p_reason        text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_workspace_name text;
  v_user_email     text;
  v_role           text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT name INTO v_workspace_name FROM public.workspaces WHERE id = p_workspace_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace not found';
  END IF;

  SELECT pr.email, mb.role
  INTO v_user_email, v_role
  FROM public.memberships mb
  JOIN public.profiles pr ON pr.id = mb.user_id
  WHERE mb.id = p_membership_id AND mb.workspace_id = p_workspace_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Membership not found';
  END IF;

  IF v_role = 'owner' THEN
    IF (
      SELECT COUNT(*) FROM public.memberships
      WHERE workspace_id = p_workspace_id AND role = 'owner'
    ) <= 1 THEN
      RAISE EXCEPTION 'Cannot remove the sole owner of a workspace';
    END IF;
  END IF;

  DELETE FROM public.memberships WHERE id = p_membership_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'remove_workspace_member',
    'workspace',
    p_workspace_id,
    v_workspace_name,
    p_reason,
    jsonb_build_object('user_email', v_user_email, 'role', v_role)
  );
END;
$$;


-- admin_remove_workspace_member (2-arg overload)
CREATE OR REPLACE FUNCTION public.admin_remove_workspace_member(
  p_workspace_id  uuid,
  p_membership_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  PERFORM public.admin_remove_workspace_member(p_workspace_id, p_membership_id, NULL);
END;
$$;


-- admin_change_workspace_member_role: changes role; prevents demoting sole owner

-- admin_change_workspace_member_role (4-arg overload)
CREATE OR REPLACE FUNCTION public.admin_change_workspace_member_role(
  p_workspace_id  uuid,
  p_membership_id uuid,
  p_role          text,
  p_reason        text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_workspace_name text;
  v_user_email     text;
  v_old_role       text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  IF p_role NOT IN ('owner', 'admin', 'member') THEN
    RAISE EXCEPTION 'Invalid role: %', p_role;
  END IF;

  SELECT name INTO v_workspace_name FROM public.workspaces WHERE id = p_workspace_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace not found';
  END IF;

  SELECT pr.email, mb.role
  INTO v_user_email, v_old_role
  FROM public.memberships mb
  JOIN public.profiles pr ON pr.id = mb.user_id
  WHERE mb.id = p_membership_id AND mb.workspace_id = p_workspace_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Membership not found';
  END IF;

  IF p_role = 'owner' OR v_old_role = 'owner' THEN
    PERFORM public.require_super_admin();
  END IF;

  IF v_old_role = 'owner' AND p_role <> 'owner' THEN
    IF (
      SELECT COUNT(*) FROM public.memberships
      WHERE workspace_id = p_workspace_id AND role = 'owner'
    ) <= 1 THEN
      RAISE EXCEPTION 'Cannot demote the sole owner of a workspace';
    END IF;
  END IF;

  UPDATE public.memberships SET role = p_role WHERE id = p_membership_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'change_workspace_member_role',
    'workspace',
    p_workspace_id,
    v_workspace_name,
    p_reason,
    jsonb_build_object('user_email', v_user_email, 'old_role', v_old_role, 'new_role', p_role)
  );
END;
$$;


-- admin_change_workspace_member_role (3-arg overload)
CREATE OR REPLACE FUNCTION public.admin_change_workspace_member_role(
  p_workspace_id  uuid,
  p_membership_id uuid,
  p_role          text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  PERFORM public.admin_change_workspace_member_role(p_workspace_id, p_membership_id, p_role, NULL);
END;
$$;

-- ==========================================
-- ADMIN SUBSCRIPTION FUNCTIONS
-- admin_list_subscriptions, admin_cancel_subscription,
-- admin_reactivate_subscription, admin_list_audit_logs
-- ==========================================


-- admin_list_subscriptions: paginated with workspace and plan info
CREATE OR REPLACE FUNCTION public.admin_list_subscriptions(
  p_limit  int  DEFAULT 50,
  p_offset int  DEFAULT 0,
  p_status text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.subscriptions s
      WHERE p_status IS NULL OR s.status = p_status::public.subscription_status
    ),
    'subscriptions', (
      SELECT json_agg(sub_data)
      FROM (
        SELECT
          s.id,
          s.status,
          s.stripe_subscription_id,
          s.stripe_customer_id,
          s.current_period_start,
          s.current_period_end,
          s.cancel_at_period_end,
          s.trial_end,
          s.default_stripe_payment_method_id,
          s.last_failed_invoice_id,
          s.last_payment_failed_at,
          s.created_at,
          w.id   AS workspace_id,
          w.name AS workspace_name,
          w.slug AS workspace_slug,
          pl.id   AS plan_id,
          pl.name AS plan_name,
          pl.price_amount,
          pl.currency,
          pl.interval AS plan_interval
        FROM public.subscriptions s
        LEFT JOIN public.workspaces w ON w.id = s.workspace_id
        LEFT JOIN public.plans pl ON pl.id = s.plan_id
        WHERE p_status IS NULL OR s.status = p_status::public.subscription_status
        ORDER BY s.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) sub_data
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_cancel_subscription: marks subscription canceled or cancel_at_period_end
CREATE OR REPLACE FUNCTION public.admin_cancel_subscription(
  p_subscription_id    uuid,
  p_cancel_immediately boolean DEFAULT false,
  p_reason             text    DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_sub            record;
  v_workspace_name text;
  v_new_status     public.subscription_status;
BEGIN
  PERFORM public.require_super_admin();

  SELECT
    s.id,
    s.stripe_subscription_id,
    s.status,
    s.workspace_id,
    w.name AS workspace_name
  INTO v_sub
  FROM public.subscriptions s
  JOIN public.workspaces w ON w.id = s.workspace_id
  WHERE s.id = p_subscription_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Subscription not found';
  END IF;

  IF v_sub.status = 'canceled'::public.subscription_status THEN
    RAISE EXCEPTION 'Subscription is already canceled';
  END IF;

  IF p_cancel_immediately THEN
    v_new_status := 'canceled'::public.subscription_status;

    UPDATE public.subscriptions
    SET
      status               = v_new_status,
      cancel_at_period_end = false,
      updated_at           = now()
    WHERE id = p_subscription_id;
  ELSE
    UPDATE public.subscriptions
    SET
      cancel_at_period_end = true,
      updated_at           = now()
    WHERE id = p_subscription_id;
  END IF;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    CASE WHEN p_cancel_immediately THEN 'subscription.cancel_immediately' ELSE 'subscription.cancel_at_period_end' END,
    'subscription',
    p_subscription_id,
    v_sub.workspace_name || ' · ' || v_sub.stripe_subscription_id,
    p_reason,
    json_build_object(
      'workspace_id',           v_sub.workspace_id,
      'stripe_subscription_id', v_sub.stripe_subscription_id,
      'previous_status',        v_sub.status
    )::jsonb
  );
END;
$$;


-- admin_reactivate_subscription: clears cancel_at_period_end
CREATE OR REPLACE FUNCTION public.admin_reactivate_subscription(
  p_subscription_id uuid,
  p_reason          text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_sub record;
BEGIN
  PERFORM public.require_super_admin();

  SELECT
    s.id,
    s.stripe_subscription_id,
    s.status,
    s.workspace_id,
    w.name AS workspace_name
  INTO v_sub
  FROM public.subscriptions s
  JOIN public.workspaces w ON w.id = s.workspace_id
  WHERE s.id = p_subscription_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Subscription not found';
  END IF;

  IF v_sub.status = 'canceled'::public.subscription_status THEN
    RAISE EXCEPTION 'Cannot reactivate a fully canceled subscription';
  END IF;

  UPDATE public.subscriptions
  SET
    cancel_at_period_end = false,
    updated_at           = now()
  WHERE id = p_subscription_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'subscription.reactivated',
    'subscription',
    p_subscription_id,
    v_sub.workspace_name || ' · ' || v_sub.stripe_subscription_id,
    p_reason,
    json_build_object(
      'workspace_id',           v_sub.workspace_id,
      'stripe_subscription_id', v_sub.stripe_subscription_id,
      'previous_status',        v_sub.status
    )::jsonb
  );
END;
$$;


-- admin_list_audit_logs: paginated audit log with optional filters
CREATE OR REPLACE FUNCTION public.admin_list_audit_logs(
  p_limit       int  DEFAULT 50,
  p_offset      int  DEFAULT 0,
  p_action      text DEFAULT NULL,
  p_target_type text DEFAULT NULL,
  p_admin_id    uuid DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.admin_audit_logs al
      WHERE (p_action IS NULL      OR al.action      = p_action)
        AND (p_target_type IS NULL OR al.target_type = p_target_type)
        AND (p_admin_id IS NULL    OR al.admin_id    = p_admin_id)
    ),
    'logs', (
      SELECT json_agg(row)
      FROM (
        SELECT
          al.id,
          al.action,
          al.target_type,
          al.target_id,
          al.target_label,
          al.reason,
          al.metadata,
          al.created_at,
          pr.email     AS admin_email,
          pr.full_name AS admin_name
        FROM public.admin_audit_logs al
        LEFT JOIN public.profiles pr ON pr.id = al.admin_id
        WHERE (p_action IS NULL      OR al.action      = p_action)
          AND (p_target_type IS NULL OR al.target_type = p_target_type)
          AND (p_admin_id IS NULL    OR al.admin_id    = p_admin_id)
        ORDER BY al.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) row
    )
  ) INTO result;

  RETURN result;
END;
$$;

-- ==========================================
-- BILLING FUNCTIONS
-- track_usage, increment_promo_redemptions,
-- admin_list_usage_events, admin_get_usage_summary,
-- admin_referral_promo_stats, admin_referral_influencer_stats
-- ==========================================


-- track_usage: idempotent event insert + aggregate upsert in one transaction
CREATE OR REPLACE FUNCTION public.track_usage(
  p_workspace_id    uuid,
  p_user_id         uuid,
  p_event_type      text,
  p_event_id        text,
  p_metric          text,
  p_value           bigint,
  p_metadata        jsonb,
  p_subscription_id uuid,
  p_period_start    timestamptz,
  p_period_end      timestamptz
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  inserted_count int;
BEGIN
  IF p_value < 0 THEN
    RAISE EXCEPTION 'value must be non-negative' USING ERRCODE = 'check_violation';
  END IF;

  IF p_metric IS NULL OR length(btrim(p_metric)) = 0 THEN
    RAISE EXCEPTION 'metric is required' USING ERRCODE = 'check_violation';
  END IF;

  IF p_event_id IS NULL OR length(btrim(p_event_id)) = 0 THEN
    RAISE EXCEPTION 'event_id is required' USING ERRCODE = 'check_violation';
  END IF;

  IF auth.uid() IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.memberships
    WHERE user_id = auth.uid() AND workspace_id = p_workspace_id
  ) THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  INSERT INTO public.usage_events (
    workspace_id, user_id, event_type, event_id, metric, value, metadata
  )
  VALUES (
    p_workspace_id, p_user_id, p_event_type, p_event_id, p_metric, p_value,
    COALESCE(p_metadata, '{}'::jsonb)
  )
  ON CONFLICT (event_id) DO NOTHING;

  GET DIAGNOSTICS inserted_count = ROW_COUNT;

  IF inserted_count = 0 THEN
    RETURN false;
  END IF;

  INSERT INTO public.usage (
    workspace_id, subscription_id, metric, quantity,
    period_start, period_end, recorded_at
  )
  VALUES (
    p_workspace_id, p_subscription_id, p_metric, p_value,
    p_period_start, p_period_end, now()
  )
  ON CONFLICT (workspace_id, subscription_id, metric, period_start)
  DO UPDATE SET
    quantity    = public.usage.quantity + EXCLUDED.quantity,
    period_end  = EXCLUDED.period_end,
    recorded_at = now();

  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.track_usage(
  uuid, uuid, text, text, text, bigint, jsonb, uuid, timestamptz, timestamptz
) TO authenticated, service_role;


-- increment_promo_redemptions: atomically increments redemption counter
CREATE OR REPLACE FUNCTION public.increment_promo_redemptions(promo_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  UPDATE public.promo_codes
  SET current_redemptions = current_redemptions + 1
  WHERE id = promo_id;
$$;


-- admin_list_usage_events: paginated usage event feed for admin observability
CREATE OR REPLACE FUNCTION public.admin_list_usage_events(
  p_limit        int         DEFAULT 50,
  p_offset       int         DEFAULT 0,
  p_workspace_id uuid        DEFAULT NULL,
  p_user_id      uuid        DEFAULT NULL,
  p_metric       text        DEFAULT NULL,
  p_event_type   text        DEFAULT NULL,
  p_since        timestamptz DEFAULT NULL,
  p_until        timestamptz DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.usage_events e
      WHERE (p_workspace_id IS NULL OR e.workspace_id = p_workspace_id)
        AND (p_user_id      IS NULL OR e.user_id      = p_user_id)
        AND (p_metric       IS NULL OR e.metric       = p_metric)
        AND (p_event_type   IS NULL OR e.event_type   = p_event_type)
        AND (p_since        IS NULL OR e.created_at  >= p_since)
        AND (p_until        IS NULL OR e.created_at  <  p_until)
    ),
    'events', COALESCE((
      SELECT json_agg(row)
      FROM (
        SELECT
          e.id,
          e.workspace_id,
          w.name              AS workspace_name,
          w.slug              AS workspace_slug,
          e.user_id,
          pr.email            AS user_email,
          pr.full_name        AS user_name,
          e.event_type,
          e.event_id,
          e.metric,
          e.value,
          e.metadata,
          e.created_at
        FROM public.usage_events e
        LEFT JOIN public.workspaces w  ON w.id  = e.workspace_id
        LEFT JOIN public.profiles   pr ON pr.id = e.user_id
        WHERE (p_workspace_id IS NULL OR e.workspace_id = p_workspace_id)
          AND (p_user_id      IS NULL OR e.user_id      = p_user_id)
          AND (p_metric       IS NULL OR e.metric       = p_metric)
          AND (p_event_type   IS NULL OR e.event_type   = p_event_type)
          AND (p_since        IS NULL OR e.created_at  >= p_since)
          AND (p_until        IS NULL OR e.created_at  <  p_until)
        ORDER BY e.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) row
    ), '[]'::json)
  ) INTO result;

  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_list_usage_events(
  int, int, uuid, uuid, text, text, timestamptz, timestamptz
) TO authenticated, service_role;


-- admin_get_usage_summary: aggregate view for the observability dashboard
CREATE OR REPLACE FUNCTION public.admin_get_usage_summary(
  p_since timestamptz DEFAULT (now() - interval '24 hours'),
  p_limit int         DEFAULT 10
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'since', p_since,
    'total_events', (
      SELECT COUNT(*) FROM public.usage_events
      WHERE p_since IS NULL OR created_at >= p_since
    ),
    'unique_workspaces', (
      SELECT COUNT(DISTINCT workspace_id) FROM public.usage_events
      WHERE p_since IS NULL OR created_at >= p_since
    ),
    'by_metric', COALESCE((
      SELECT json_agg(row ORDER BY row.event_count DESC)
      FROM (
        SELECT
          metric,
          COUNT(*)           AS event_count,
          SUM(value)::bigint AS total_value
        FROM public.usage_events
        WHERE p_since IS NULL OR created_at >= p_since
        GROUP BY metric
      ) row
    ), '[]'::json),
    'top_workspaces', COALESCE((
      SELECT json_agg(row ORDER BY row.event_count DESC)
      FROM (
        SELECT
          e.workspace_id,
          w.name               AS workspace_name,
          w.slug               AS workspace_slug,
          w.is_banned          AS workspace_is_banned,
          COUNT(*)             AS event_count,
          SUM(e.value)::bigint AS total_value,
          COUNT(DISTINCT e.metric) AS distinct_metrics
        FROM public.usage_events e
        LEFT JOIN public.workspaces w ON w.id = e.workspace_id
        WHERE p_since IS NULL OR e.created_at >= p_since
        GROUP BY e.workspace_id, w.name, w.slug, w.is_banned
        ORDER BY COUNT(*) DESC
        LIMIT p_limit
      ) row
    ), '[]'::json)
  ) INTO result;

  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_usage_summary(
  timestamptz, int
) TO authenticated, service_role;


-- admin_referral_promo_stats: per-promo-code referral conversion stats
CREATE OR REPLACE FUNCTION public.admin_referral_promo_stats()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
BEGIN
  IF NOT EXISTS (SELECT 1 FROM platform_admins WHERE user_id = v_caller_id) THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'P0401';
  END IF;

  RETURN (
    SELECT jsonb_agg(row_to_json(t))
    FROM (
      SELECT
        r.promo_code_id,
        pc.code                                                       AS promo_code,
        COUNT(r.id)                                                   AS total_referrals,
        COUNT(r.id) FILTER (WHERE r.status IN ('converted','rewarded')) AS total_converted,
        ROUND(
          COUNT(r.id) FILTER (WHERE r.status IN ('converted','rewarded'))::numeric
          / NULLIF(COUNT(r.id), 0) * 100,
          2
        )                                                             AS conversion_rate,
        COALESCE(SUM(p.price_amount) FILTER (WHERE r.status IN ('converted','rewarded')), 0)
                                                                      AS total_revenue
      FROM referrals r
      JOIN promo_codes pc ON pc.id = r.promo_code_id
      LEFT JOIN subscriptions s ON s.id = r.subscription_id
      LEFT JOIN plans p ON p.id = s.plan_id
      GROUP BY r.promo_code_id, pc.code
      ORDER BY total_referrals DESC
    ) t
  );
END;
$$;


-- admin_referral_influencer_stats: per-referrer user conversion stats
CREATE OR REPLACE FUNCTION public.admin_referral_influencer_stats()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
BEGIN
  IF NOT EXISTS (SELECT 1 FROM platform_admins WHERE user_id = v_caller_id) THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'P0401';
  END IF;

  RETURN (
    SELECT jsonb_agg(row_to_json(t))
    FROM (
      SELECT
        r.referrer_user_id,
        prof.email                                                    AS referrer_email,
        r.referrer_workspace_id,
        ws.name                                                       AS referrer_workspace_name,
        COUNT(r.id)                                                   AS total_referrals,
        COUNT(r.id) FILTER (WHERE r.status IN ('converted','rewarded')) AS total_converted,
        COALESCE(SUM(p.price_amount) FILTER (WHERE r.status IN ('converted','rewarded')), 0)
                                                                      AS total_revenue
      FROM referrals r
      LEFT JOIN profiles prof ON prof.id = r.referrer_user_id
      LEFT JOIN workspaces ws ON ws.id = r.referrer_workspace_id
      LEFT JOIN subscriptions s ON s.id = r.subscription_id
      LEFT JOIN plans p ON p.id = s.plan_id
      WHERE r.referrer_user_id IS NOT NULL
      GROUP BY r.referrer_user_id, prof.email, r.referrer_workspace_id, ws.name
      ORDER BY total_referrals DESC
    ) t
  );
END;
$$;

-- ==========================================
-- ADMIN ENTERPRISE FUNCTIONS
-- admin_assign_enterprise_subscription
-- admin_update_enterprise_subscription
-- admin_remove_enterprise_subscription
-- admin_get_enterprise_subscription
-- admin_list_enterprise_subscriptions
-- ==========================================


-- admin_assign_enterprise_subscription
-- Creates a new enterprise_subscriptions record and links it to an existing
-- active subscription row. Also writes an audit log entry.
CREATE OR REPLACE FUNCTION public.admin_assign_enterprise_subscription(
  p_workspace_id            uuid,
  p_subscription_id         uuid,
  p_custom_price_monthly    integer  DEFAULT NULL,
  p_custom_price_yearly     integer  DEFAULT NULL,
  p_currency                text     DEFAULT 'usd',
  p_stripe_monthly_price_id text     DEFAULT NULL,
  p_stripe_yearly_price_id  text     DEFAULT NULL,
  p_entitlement_overrides   jsonb    DEFAULT '{}'::jsonb,
  p_contract_notes          text     DEFAULT NULL,
  p_reason                  text     DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id       uuid := auth.uid();
  v_new_id         uuid;
  v_workspace_name text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT name INTO v_workspace_name FROM public.workspaces WHERE id = p_workspace_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Workspace not found' USING ERRCODE = 'P0002';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE id = p_subscription_id AND workspace_id = p_workspace_id
  ) THEN
    RAISE EXCEPTION 'Subscription does not belong to this workspace' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.enterprise_subscriptions (
    workspace_id,
    subscription_id,
    custom_price_monthly,
    custom_price_yearly,
    currency,
    stripe_monthly_price_id,
    stripe_yearly_price_id,
    entitlement_overrides,
    contract_notes,
    assigned_by
  ) VALUES (
    p_workspace_id,
    p_subscription_id,
    p_custom_price_monthly,
    p_custom_price_yearly,
    p_currency,
    p_stripe_monthly_price_id,
    p_stripe_yearly_price_id,
    COALESCE(p_entitlement_overrides, '{}'::jsonb),
    p_contract_notes,
    v_admin_id
  )
  ON CONFLICT (workspace_id) DO UPDATE SET
    subscription_id           = EXCLUDED.subscription_id,
    custom_price_monthly      = EXCLUDED.custom_price_monthly,
    custom_price_yearly       = EXCLUDED.custom_price_yearly,
    currency                  = EXCLUDED.currency,
    stripe_monthly_price_id   = EXCLUDED.stripe_monthly_price_id,
    stripe_yearly_price_id    = EXCLUDED.stripe_yearly_price_id,
    entitlement_overrides     = EXCLUDED.entitlement_overrides,
    contract_notes            = EXCLUDED.contract_notes,
    assigned_by               = v_admin_id,
    assigned_at               = now(),
    updated_at                = now()
  RETURNING id INTO v_new_id;

  PERFORM public.admin_write_audit_log(
    v_admin_id,
    'enterprise.assign',
    'subscription',
    p_subscription_id,
    v_workspace_name,
    p_reason,
    json_build_object(
      'workspace_id',         p_workspace_id,
      'custom_price_monthly', p_custom_price_monthly,
      'custom_price_yearly',  p_custom_price_yearly,
      'currency',             p_currency
    )::jsonb
  );

  RETURN v_new_id;
END;
$$;


-- admin_update_enterprise_subscription
-- Mutates fields on an existing enterprise record. All params are optional;
-- pass NULL to leave a field unchanged (use p_clear_notes=true to wipe notes).
CREATE OR REPLACE FUNCTION public.admin_update_enterprise_subscription(
  p_enterprise_id           uuid,
  p_custom_price_monthly    integer  DEFAULT NULL,
  p_custom_price_yearly     integer  DEFAULT NULL,
  p_stripe_monthly_price_id text     DEFAULT NULL,
  p_stripe_yearly_price_id  text     DEFAULT NULL,
  p_entitlement_overrides   jsonb    DEFAULT NULL,
  p_contract_notes          text     DEFAULT NULL,
  p_reason                  text     DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id       uuid := auth.uid();
  v_rec            record;
  v_workspace_name text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT es.*, w.name AS workspace_name
  INTO v_rec
  FROM public.enterprise_subscriptions es
  JOIN public.workspaces w ON w.id = es.workspace_id
  WHERE es.id = p_enterprise_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enterprise subscription not found' USING ERRCODE = 'P0002';
  END IF;

  v_workspace_name := v_rec.workspace_name;

  UPDATE public.enterprise_subscriptions
  SET
    custom_price_monthly    = COALESCE(p_custom_price_monthly,    custom_price_monthly),
    custom_price_yearly     = COALESCE(p_custom_price_yearly,     custom_price_yearly),
    stripe_monthly_price_id = COALESCE(p_stripe_monthly_price_id, stripe_monthly_price_id),
    stripe_yearly_price_id  = COALESCE(p_stripe_yearly_price_id,  stripe_yearly_price_id),
    entitlement_overrides   = COALESCE(p_entitlement_overrides,   entitlement_overrides),
    contract_notes          = COALESCE(p_contract_notes,          contract_notes),
    updated_at              = now()
  WHERE id = p_enterprise_id;

  PERFORM public.admin_write_audit_log(
    v_admin_id,
    'enterprise.update',
    'subscription',
    v_rec.subscription_id,
    v_workspace_name,
    p_reason,
    json_build_object(
      'enterprise_id',        p_enterprise_id,
      'custom_price_monthly', p_custom_price_monthly,
      'custom_price_yearly',  p_custom_price_yearly
    )::jsonb
  );
END;
$$;


-- admin_remove_enterprise_subscription
-- Deletes the enterprise record, reverting the workspace to standard plan entitlements.
CREATE OR REPLACE FUNCTION public.admin_remove_enterprise_subscription(
  p_enterprise_id uuid,
  p_reason        text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id       uuid := auth.uid();
  v_rec            record;
  v_workspace_name text;
BEGIN
  PERFORM public.require_platform_admin_mutator();

  SELECT es.*, w.name AS workspace_name
  INTO v_rec
  FROM public.enterprise_subscriptions es
  JOIN public.workspaces w ON w.id = es.workspace_id
  WHERE es.id = p_enterprise_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enterprise subscription not found' USING ERRCODE = 'P0002';
  END IF;

  v_workspace_name := v_rec.workspace_name;

  DELETE FROM public.enterprise_subscriptions WHERE id = p_enterprise_id;

  PERFORM public.admin_write_audit_log(
    v_admin_id,
    'enterprise.remove',
    'subscription',
    v_rec.subscription_id,
    v_workspace_name,
    p_reason,
    json_build_object(
      'enterprise_id', p_enterprise_id,
      'workspace_id',  v_rec.workspace_id
    )::jsonb
  );
END;
$$;


-- admin_get_enterprise_subscription
-- Returns the enterprise record for a workspace (admin use).
CREATE OR REPLACE FUNCTION public.admin_get_enterprise_subscription(
  p_workspace_id uuid
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT row_to_json(t) INTO result
  FROM (
    SELECT
      es.id,
      es.workspace_id,
      es.subscription_id,
      es.custom_price_monthly,
      es.custom_price_yearly,
      es.currency,
      es.stripe_monthly_price_id,
      es.stripe_yearly_price_id,
      es.entitlement_overrides,
      es.contract_notes,
      es.assigned_by,
      es.assigned_at,
      es.created_at,
      es.updated_at,
      w.name  AS workspace_name,
      w.slug  AS workspace_slug,
      pr.email AS assigned_by_email
    FROM public.enterprise_subscriptions es
    JOIN public.workspaces w  ON w.id  = es.workspace_id
    LEFT JOIN public.profiles pr ON pr.id = es.assigned_by
    WHERE es.workspace_id = p_workspace_id
  ) t;

  RETURN result;
END;
$$;


-- admin_list_enterprise_subscriptions
-- Paginated list of all enterprise subscriptions.
CREATE OR REPLACE FUNCTION public.admin_list_enterprise_subscriptions(
  p_limit  int DEFAULT 50,
  p_offset int DEFAULT 0
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (SELECT COUNT(*) FROM public.enterprise_subscriptions),
    'enterprise_subscriptions', COALESCE((
      SELECT json_agg(row)
      FROM (
        SELECT
          es.id,
          es.workspace_id,
          es.subscription_id,
          es.custom_price_monthly,
          es.custom_price_yearly,
          es.currency,
          es.stripe_monthly_price_id,
          es.stripe_yearly_price_id,
          es.entitlement_overrides,
          es.contract_notes,
          es.assigned_by,
          es.assigned_at,
          es.created_at,
          es.updated_at,
          w.name         AS workspace_name,
          w.slug         AS workspace_slug,
          s.status       AS subscription_status,
          s.current_period_end,
          s.billing_interval,
          pl.name        AS plan_name,
          pr.email       AS assigned_by_email
        FROM public.enterprise_subscriptions es
        JOIN public.workspaces    w  ON w.id  = es.workspace_id
        JOIN public.subscriptions s  ON s.id  = es.subscription_id
        JOIN public.plans         pl ON pl.id = s.plan_id
        LEFT JOIN public.profiles pr ON pr.id = es.assigned_by
        ORDER BY es.assigned_at DESC
        LIMIT p_limit OFFSET p_offset
      ) row
    ), '[]'::json)
  ) INTO result;

  RETURN result;
END;
$$;


GRANT EXECUTE ON FUNCTION public.admin_assign_enterprise_subscription(
  uuid, uuid, integer, integer, text, text, text, jsonb, text, text
) TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.admin_update_enterprise_subscription(
  uuid, integer, integer, text, text, jsonb, text, text
) TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.admin_remove_enterprise_subscription(
  uuid, text
) TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.admin_get_enterprise_subscription(uuid)
  TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.admin_list_enterprise_subscriptions(int, int)
  TO authenticated, service_role;

-- ==========================================
-- PLATFORM ADMIN MANAGEMENT
-- admin_list_platform_admins, create/accept/revoke/resend platform admin invites,
-- admin_update_platform_admin_role, admin_disable_platform_admin,
-- admin_enable_platform_admin, admin_remove_platform_admin
-- ==========================================


-- admin_list_platform_admins: paginated platform admin roster

-- admin_list_platform_admins (3-arg overload)
CREATE OR REPLACE FUNCTION public.admin_list_platform_admins(
  p_limit  int DEFAULT 50,
  p_offset int DEFAULT 0,
  p_search text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.platform_admins pa
      JOIN public.profiles p ON p.id = pa.user_id
      WHERE (
        p_search IS NULL
        OR p.email ILIKE '%' || p_search || '%'
        OR p.full_name ILIKE '%' || p_search || '%'
      )
    ),
    'admins', (
      SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
      FROM (
        SELECT
          pa.id,
          pa.user_id,
          pa.role::text AS role,
          pa.created_at,
          pa.created_by,
          pa.disabled_at,
          pa.invited_by,
          pa.accepted_at,
          p.email,
          p.full_name,
          p.avatar_url,
          creator.email AS created_by_email,
          creator.full_name AS created_by_name,
          inviter.email AS invited_by_email,
          inviter.full_name AS invited_by_name,
          au.last_sign_in_at AS last_activity_at
        FROM public.platform_admins pa
        JOIN public.profiles p ON p.id = pa.user_id
        LEFT JOIN public.profiles creator ON creator.id = pa.created_by
        LEFT JOIN public.profiles inviter ON inviter.id = pa.invited_by
        LEFT JOIN auth.users au ON au.id = pa.user_id
        WHERE (
          p_search IS NULL
          OR p.email ILIKE '%' || p_search || '%'
          OR p.full_name ILIKE '%' || p_search || '%'
        )
        ORDER BY pa.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) t
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_list_platform_admins (4-arg overload)
CREATE OR REPLACE FUNCTION public.admin_list_platform_admins(
  p_limit  int DEFAULT 50,
  p_offset int DEFAULT 0,
  p_search text DEFAULT NULL,
  p_role   text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.platform_admins pa
      JOIN public.profiles p ON p.id = pa.user_id
      WHERE (
        p_search IS NULL
        OR p.email ILIKE '%' || p_search || '%'
        OR p.full_name ILIKE '%' || p_search || '%'
      )
      AND (
        p_role IS NULL
        OR pa.role::text = p_role
      )
    ),
    'admins', (
      SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
      FROM (
        SELECT
          pa.id,
          pa.user_id,
          pa.role::text AS role,
          pa.created_at,
          pa.created_by,
          pa.disabled_at,
          pa.invited_by,
          pa.accepted_at,
          p.email,
          p.full_name,
          p.avatar_url,
          creator.email AS created_by_email,
          creator.full_name AS created_by_name,
          inviter.email AS invited_by_email,
          inviter.full_name AS invited_by_name,
          au.last_sign_in_at AS last_activity_at
        FROM public.platform_admins pa
        JOIN public.profiles p ON p.id = pa.user_id
        LEFT JOIN public.profiles creator ON creator.id = pa.created_by
        LEFT JOIN public.profiles inviter ON inviter.id = pa.invited_by
        LEFT JOIN auth.users au ON au.id = pa.user_id
        WHERE (
          p_search IS NULL
          OR p.email ILIKE '%' || p_search || '%'
          OR p.full_name ILIKE '%' || p_search || '%'
        )
        AND (
          p_role IS NULL
          OR pa.role::text = p_role
        )
        ORDER BY pa.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) t
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- admin_list_platform_admin_invites: platform admins can read pending invites
CREATE OR REPLACE FUNCTION public.admin_list_platform_admin_invites(
  p_limit  int DEFAULT 50,
  p_offset int DEFAULT 0,
  p_status text DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  IF NOT public.is_platform_admin() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT json_build_object(
    'total', (
      SELECT COUNT(*)
      FROM public.platform_admin_invites i
      WHERE (
        p_status IS NULL
        OR i.status::text = p_status
        OR (p_status = 'expired' AND i.status = 'pending'::public.invite_status AND i.expires_at < now())
      )
    ),
    'invites', (
      SELECT COALESCE(json_agg(row_to_json(t)), '[]'::json)
      FROM (
        SELECT
          i.id,
          i.email,
          i.role::text AS role,
          CASE
            WHEN i.status = 'pending'::public.invite_status AND i.expires_at < now() THEN 'expired'
            ELSE i.status::text
          END AS status,
          i.invited_by,
          i.accepted_at,
          i.accepted_by,
          i.revoked_at,
          i.revoked_by,
          i.expires_at,
          i.created_at,
          i.updated_at,
          inviter.email AS inviter_email,
          inviter.full_name AS inviter_name
        FROM public.platform_admin_invites i
        LEFT JOIN public.profiles inviter ON inviter.id = i.invited_by
        WHERE (
          p_status IS NULL
          OR i.status::text = p_status
          OR (p_status = 'expired' AND i.status = 'pending'::public.invite_status AND i.expires_at < now())
        )
        ORDER BY i.created_at DESC
        LIMIT p_limit OFFSET p_offset
      ) t
    )
  ) INTO result;

  RETURN result;
END;
$$;


-- Legacy invite RPCs (pre token_hash): must drop before CREATE OR REPLACE when parameter names change
DROP FUNCTION IF EXISTS public.create_platform_admin_invite(text, public.platform_admin_role, text, timestamp with time zone);
DROP FUNCTION IF EXISTS public.get_platform_admin_invite_by_token(text);
DROP FUNCTION IF EXISTS public.accept_platform_admin_invite(text);
DROP FUNCTION IF EXISTS public.resend_platform_admin_invite(uuid, text, timestamp with time zone);


-- create_platform_admin_invite: super_admin only
CREATE OR REPLACE FUNCTION public.create_platform_admin_invite(
  p_email       text,
  p_role        public.platform_admin_role,
  p_token_hash  text,
  p_expires_at  timestamp with time zone
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email      text;
  v_invite_id  uuid;
BEGIN
  PERFORM public.require_super_admin();

  v_email := lower(trim(p_email));

  IF p_role = 'super_admin'::public.platform_admin_role THEN
    RAISE EXCEPTION 'FORBIDDEN: cannot invite super_admin via invite';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.platform_admins pa
    JOIN auth.users au ON au.id = pa.user_id
    WHERE lower(au.email) = v_email
      AND pa.disabled_at IS NULL
  ) THEN
    RAISE EXCEPTION 'ALREADY_PLATFORM_ADMIN';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.platform_admin_invites
    WHERE email = v_email AND status = 'pending'::public.invite_status
  ) THEN
    RAISE EXCEPTION 'INVITE_ALREADY_PENDING';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.memberships m
    JOIN auth.users au ON au.id = m.user_id
    WHERE lower(au.email) = v_email
  ) THEN
    RAISE EXCEPTION 'TENANT_USER_CANNOT_BECOME_PLATFORM_ADMIN';
  END IF;

  INSERT INTO public.platform_admin_invites (email, role, token_hash, invited_by, expires_at)
  VALUES (v_email, p_role, p_token_hash, auth.uid(), p_expires_at)
  RETURNING id INTO v_invite_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'platform_admin.invite_created',
    'platform_admin_invite',
    v_invite_id,
    v_email,
    NULL,
    jsonb_build_object('role', p_role::text)
  );

  RETURN v_invite_id;
END;
$$;


-- get_platform_admin_invite_by_token_hash
CREATE OR REPLACE FUNCTION public.get_platform_admin_invite_by_token_hash(p_token_hash text)
RETURNS TABLE (
  id           uuid,
  email        text,
  role         public.platform_admin_role,
  status       public.invite_status,
  invited_by   uuid,
  accepted_at  timestamp with time zone,
  accepted_by  uuid,
  revoked_at   timestamp with time zone,
  revoked_by   uuid,
  expires_at   timestamp with time zone,
  created_at   timestamp with time zone,
  updated_at   timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    i.id, i.email, i.role, i.status,
    i.invited_by, i.accepted_at, i.accepted_by,
    i.revoked_at, i.revoked_by,
    i.expires_at, i.created_at, i.updated_at
  FROM public.platform_admin_invites i
  WHERE i.token_hash = p_token_hash;
END;
$$;


-- accept_platform_admin_invite
CREATE OR REPLACE FUNCTION public.accept_platform_admin_invite(p_token_hash text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite        public.platform_admin_invites;
  v_caller_email  text;
BEGIN
  SELECT * INTO v_invite
  FROM public.platform_admin_invites
  WHERE token_hash = p_token_hash
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  IF v_invite.status = 'accepted' THEN
    RAISE EXCEPTION 'INVITE_ALREADY_ACCEPTED';
  END IF;

  IF v_invite.status = 'revoked' THEN
    RAISE EXCEPTION 'INVITE_REVOKED';
  END IF;

  IF v_invite.status = 'expired' THEN
    RAISE EXCEPTION 'INVITE_EXPIRED';
  END IF;

  IF v_invite.expires_at < now() THEN
    UPDATE public.platform_admin_invites
    SET status = 'expired', updated_at = now()
    WHERE id = v_invite.id;
    RAISE EXCEPTION 'INVITE_EXPIRED';
  END IF;

  SELECT lower(email) INTO v_caller_email
  FROM auth.users
  WHERE id = auth.uid();

  IF NOT FOUND OR v_caller_email IS NULL THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND';
  END IF;

  IF v_caller_email <> v_invite.email THEN
    RAISE EXCEPTION 'EMAIL_MISMATCH';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.full_name IS NOT NULL
      AND trim(p.full_name) <> ''
  ) THEN
    RAISE EXCEPTION 'ONBOARDING_REQUIRED';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.memberships WHERE user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'TENANT_USER_CANNOT_BECOME_PLATFORM_ADMIN';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.platform_admins
    WHERE user_id = auth.uid() AND disabled_at IS NULL
  ) THEN
    UPDATE public.platform_admin_invites
    SET status = 'accepted', accepted_at = now(), accepted_by = auth.uid(), updated_at = now()
    WHERE id = v_invite.id;
    RAISE EXCEPTION 'ALREADY_PLATFORM_ADMIN';
  END IF;

  INSERT INTO public.platform_admins (user_id, role, created_by, invited_by, accepted_at)
  VALUES (auth.uid(), v_invite.role, v_invite.invited_by, v_invite.invited_by, now())
  ON CONFLICT (user_id) DO UPDATE
  SET role = EXCLUDED.role,
      disabled_at = NULL,
      invited_by = EXCLUDED.invited_by,
      accepted_at = now();

  UPDATE public.platform_admin_invites
  SET status = 'accepted', accepted_at = now(), accepted_by = auth.uid(), updated_at = now()
  WHERE id = v_invite.id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'platform_admin.invite_accepted',
    'platform_admin',
    auth.uid(),
    v_invite.email,
    NULL,
    jsonb_build_object('role', v_invite.role::text)
  );
END;
$$;


-- revoke_platform_admin_invite
CREATE OR REPLACE FUNCTION public.revoke_platform_admin_invite(p_invite_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_invite public.platform_admin_invites;
BEGIN
  PERFORM public.require_super_admin();

  SELECT * INTO v_invite
  FROM public.platform_admin_invites
  WHERE id = p_invite_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  IF v_invite.status <> 'pending' THEN
    RAISE EXCEPTION 'INVITE_NOT_PENDING: cannot revoke a % invite', v_invite.status;
  END IF;

  UPDATE public.platform_admin_invites
  SET status = 'revoked', revoked_at = now(), revoked_by = auth.uid(), updated_at = now()
  WHERE id = p_invite_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'platform_admin.invite_revoked',
    'platform_admin_invite',
    p_invite_id,
    v_invite.email,
    NULL,
    '{}'::jsonb
  );
END;
$$;


-- resend_platform_admin_invite
CREATE OR REPLACE FUNCTION public.resend_platform_admin_invite(
  p_invite_id     uuid,
  p_new_token_hash text,
  p_expires_at    timestamp with time zone
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite public.platform_admin_invites;
BEGIN
  PERFORM public.require_super_admin();

  SELECT * INTO v_invite
  FROM public.platform_admin_invites
  WHERE id = p_invite_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  IF v_invite.status = 'accepted' THEN
    RAISE EXCEPTION 'INVITE_ALREADY_ACCEPTED';
  END IF;

  IF v_invite.status = 'revoked' THEN
    RAISE EXCEPTION 'INVITE_REVOKED: cannot resend a revoked invite';
  END IF;

  UPDATE public.platform_admin_invites
  SET token_hash = p_new_token_hash,
      expires_at = p_expires_at,
      status = 'pending',
      revoked_at = NULL,
      revoked_by = NULL,
      invited_by = auth.uid(),
      updated_at = now()
  WHERE id = p_invite_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'platform_admin.invite_resent',
    'platform_admin_invite',
    p_invite_id,
    v_invite.email,
    NULL,
    '{}'::jsonb
  );
END;
$$;


-- admin_update_platform_admin_role: super_admin only, guards last super_admin
CREATE OR REPLACE FUNCTION public.admin_update_platform_admin_role(
  p_admin_id uuid,
  p_role     public.platform_admin_role
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_target public.platform_admins;
  v_super_count int;
BEGIN
  PERFORM public.require_super_admin();

  IF p_role = 'super_admin'::public.platform_admin_role AND auth.uid() = (
    SELECT user_id FROM public.platform_admins WHERE id = p_admin_id
  ) THEN
    RAISE EXCEPTION 'FORBIDDEN: cannot self-elevate to super_admin';
  END IF;

  SELECT * INTO v_target FROM public.platform_admins WHERE id = p_admin_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ADMIN_NOT_FOUND';
  END IF;

  IF auth.uid() = v_target.user_id THEN
    RAISE EXCEPTION 'FORBIDDEN: cannot change own role';
  END IF;

  IF v_target.role = 'super_admin'::public.platform_admin_role
     AND p_role <> 'super_admin'::public.platform_admin_role THEN
    SELECT COUNT(*) INTO v_super_count
    FROM public.platform_admins
    WHERE role = 'super_admin'::public.platform_admin_role
      AND disabled_at IS NULL
      AND id <> p_admin_id;
    IF v_super_count < 1 THEN
      RAISE EXCEPTION 'LAST_SUPER_ADMIN: cannot downgrade the last super_admin';
    END IF;
  END IF;

  IF p_role = 'super_admin'::public.platform_admin_role
     AND v_target.role <> 'super_admin'::public.platform_admin_role THEN
    RAISE EXCEPTION 'FORBIDDEN: cannot promote to super_admin via role update';
  END IF;

  UPDATE public.platform_admins SET role = p_role WHERE id = p_admin_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'platform_admin.role_updated',
    'platform_admin',
    v_target.user_id,
    (SELECT email FROM public.profiles WHERE id = v_target.user_id),
    NULL,
    jsonb_build_object('old_role', v_target.role::text, 'new_role', p_role::text)
  );
END;
$$;


-- admin_disable_platform_admin
CREATE OR REPLACE FUNCTION public.admin_disable_platform_admin(p_admin_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_target public.platform_admins;
  v_super_count int;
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
    SELECT COUNT(*) INTO v_super_count
    FROM public.platform_admins
    WHERE role = 'super_admin'::public.platform_admin_role
      AND disabled_at IS NULL
      AND id <> p_admin_id;
    IF v_super_count < 1 THEN
      RAISE EXCEPTION 'LAST_SUPER_ADMIN: cannot disable the last super_admin';
    END IF;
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


-- admin_enable_platform_admin
CREATE OR REPLACE FUNCTION public.admin_enable_platform_admin(p_admin_id uuid)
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

  UPDATE public.platform_admins SET disabled_at = NULL WHERE id = p_admin_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'platform_admin.enabled',
    'platform_admin',
    v_target.user_id,
    (SELECT email FROM public.profiles WHERE id = v_target.user_id),
    NULL,
    '{}'::jsonb
  );
END;
$$;


-- admin_remove_platform_admin: purge platform admin app data, profile; returns user_id for auth cleanup
DROP FUNCTION IF EXISTS public.admin_remove_platform_admin(uuid);
DROP FUNCTION IF EXISTS public.admin_remove_platform_admin(uuid, uuid);
DROP FUNCTION IF EXISTS public.admin_remove_platform_admin(uuid, uuid, text);
CREATE OR REPLACE FUNCTION public.admin_remove_platform_admin(
  p_admin_id uuid,
  p_actor_id uuid DEFAULT NULL,
  p_reason     text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_target      public.platform_admins;
  v_caller_role public.platform_admin_role;
  v_email       text;
  v_provider    text;
  v_user_id     uuid;
  v_actor_id    uuid;
BEGIN
  v_actor_id := COALESCE(p_actor_id, auth.uid());
  IF v_actor_id IS NULL THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  v_caller_role := public.get_platform_admin_role(v_actor_id);
  IF v_caller_role IS NULL THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  IF v_caller_role IS DISTINCT FROM 'super_admin'::public.platform_admin_role THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  SELECT * INTO v_target FROM public.platform_admins WHERE id = p_admin_id;
  IF NOT FOUND THEN
    SELECT aal.target_id INTO v_user_id
    FROM public.admin_audit_logs aal
    WHERE aal.action IN ('platform_admin.deleted', 'platform_admin.removed')
      AND aal.metadata->>'admin_id' = p_admin_id::text
    ORDER BY aal.created_at DESC
    LIMIT 1;

    IF v_user_id IS NOT NULL
       AND EXISTS (SELECT 1 FROM auth.users au WHERE au.id = v_user_id)
       AND NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id = v_user_id)
       AND NOT public.is_platform_admin(v_user_id) THEN
      RETURN v_user_id;
    END IF;

    RAISE EXCEPTION 'ADMIN_NOT_FOUND';
  END IF;

  IF v_actor_id = v_target.user_id THEN
    RAISE EXCEPTION 'FORBIDDEN: cannot remove yourself';
  END IF;

  IF v_target.role = 'super_admin'::public.platform_admin_role THEN
    RAISE EXCEPTION 'CANNOT_REMOVE_SUPER_ADMIN';
  END IF;

  SELECT
    COALESCE(p.email, au.email),
    COALESCE(
      au.raw_app_meta_data->>'provider',
      (SELECT i.provider FROM auth.identities i WHERE i.user_id = au.id ORDER BY i.created_at LIMIT 1)
    )
  INTO v_email, v_provider
  FROM auth.users au
  LEFT JOIN public.profiles p ON p.id = au.id
  WHERE au.id = v_target.user_id;

  DELETE FROM public.admin_audit_logs WHERE admin_id = v_target.user_id;

  PERFORM public.admin_write_audit_log(
    v_actor_id,
    'platform_admin.deleted',
    'platform_admin',
    v_target.user_id,
    v_email,
    p_reason,
    jsonb_build_object(
      'role', v_target.role::text,
      'admin_id', p_admin_id,
      'provider', v_provider,
      'removed_user_id', v_target.user_id
    )
  );

  DELETE FROM public.platform_admins WHERE id = p_admin_id;

  PERFORM public.purge_user_data(v_target.user_id, v_email);

  IF v_email IS NOT NULL THEN
    DELETE FROM public.platform_admin_invites WHERE lower(email) = lower(v_email);
  END IF;

  DELETE FROM public.profiles WHERE id = v_target.user_id;

  RETURN v_target.user_id;
END;
$$;


-- delete_platform_admin_invite: permanently removes an archived invite (super_admin only)
CREATE OR REPLACE FUNCTION public.delete_platform_admin_invite(p_invite_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite public.platform_admin_invites;
BEGIN
  PERFORM public.require_super_admin();

  SELECT * INTO v_invite
  FROM public.platform_admin_invites
  WHERE id = p_invite_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVITE_NOT_FOUND';
  END IF;

  IF v_invite.status = 'pending' AND v_invite.expires_at >= now() THEN
    RAISE EXCEPTION 'INVITE_NOT_ARCHIVED: cannot delete a pending invite';
  END IF;

  DELETE FROM public.platform_admin_invites WHERE id = p_invite_id;

  PERFORM public.admin_write_audit_log(
    auth.uid(),
    'platform_admin.invite_deleted',
    'platform_admin_invite',
    p_invite_id,
    v_invite.email,
    NULL,
    '{}'::jsonb
  );
END;
$$;


-- delete_expired_platform_admin_invites: super_admin only
CREATE OR REPLACE FUNCTION public.delete_expired_platform_admin_invites()
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted int;
BEGIN
  PERFORM public.require_super_admin();

  WITH deleted AS (
    DELETE FROM public.platform_admin_invites
    WHERE status = 'expired'::public.invite_status
       OR (status = 'pending'::public.invite_status AND expires_at < now())
    RETURNING id
  )
  SELECT COUNT(*)::int INTO v_deleted FROM deleted;

  RETURN v_deleted;
END;
$$;


-- accept_pending_platform_admin_invite: accepts the caller's pending invite by email (no token in URL)
CREATE OR REPLACE FUNCTION public.accept_pending_platform_admin_invite()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_email text;
  v_invite       public.platform_admin_invites;
BEGIN
  SELECT lower(email) INTO v_caller_email
  FROM auth.users
  WHERE id = auth.uid();

  IF NOT FOUND OR v_caller_email IS NULL THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND';
  END IF;

  SELECT * INTO v_invite
  FROM public.platform_admin_invites
  WHERE lower(email) = v_caller_email
    AND status = 'pending'::public.invite_status
    AND expires_at >= now()
  ORDER BY created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.full_name IS NOT NULL
      AND trim(p.full_name) <> ''
  ) THEN
    RETURN false;
  END IF;

  PERFORM public.accept_platform_admin_invite(v_invite.token_hash);
  RETURN true;
END;
$$;
-- =============================================================================
-- 8. TRIGGERS
-- =============================================================================

-- ==========================================
-- TRIGGERS
-- All updated_at triggers across all tables.
-- Depends on: functions/helpers.sql (set_updated_at)
-- ==========================================

CREATE TRIGGER invites_set_updated_at
  BEFORE UPDATE ON public.invites
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER platform_admin_invites_set_updated_at
  BEFORE UPDATE ON public.platform_admin_invites
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER plans_set_updated_at
  BEFORE UPDATE ON public.plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER subscriptions_set_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER billing_settings_set_updated_at
  BEFORE UPDATE ON public.billing_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_legal_documents_updated_at
  BEFORE UPDATE ON public.legal_documents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_enterprise_subscriptions_updated_at
  BEFORE UPDATE ON public.enterprise_subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
-- =============================================================================
-- 9. SEEDS
-- =============================================================================

-- ==========================================
-- SEED: PLANS
-- Three canonical subscription plans.
-- stripe_product_id / stripe_price_id are placeholders — run syncPlanToStripe
-- after applying migrations to populate them from Stripe.
-- ==========================================

INSERT INTO public.plans (name, slug, description, billing_model, stripe_product_id, stripe_price_id, price_amount, currency, interval, features, limits, is_active)
VALUES
  (
    'Starter',
    'starter',
    'Perfect for small teams getting started.',
    'seat_based',
    NULL,
    NULL,
    2900,
    'usd',
    'month',
    '{"seats": 5, "storage_gb": 10, "integrations": ["slack", "github"], "support": "email"}'::jsonb,
    '{"max_seats": 5, "max_projects": 10, "max_storage_gb": 10}'::jsonb,
    true
  ),
  (
    'Pro',
    'pro',
    'For growing teams that need more power.',
    'seat_based',
    NULL,
    NULL,
    3900,
    'usd',
    'month',
    '{"seats": 20, "storage_gb": 100, "integrations": ["slack", "github", "jira", "notion"], "support": "priority", "analytics": true}'::jsonb,
    '{"max_seats": 20, "max_projects": -1, "max_storage_gb": 100}'::jsonb,
    true
  ),
  (
    'Enterprise',
    'enterprise',
    'Custom solutions for large organisations.',
    'seat_based',
    NULL,
    NULL,
    NULL,
    'usd',
    'month',
    '{"seats": -1, "storage_gb": -1, "integrations": "all", "support": "dedicated", "analytics": true, "sso": true, "audit_logs": true, "custom_contracts": true}'::jsonb,
    '{"max_seats": -1, "max_projects": -1, "max_storage_gb": -1}'::jsonb,
    true
  );

-- ==========================================
-- SEED: BILLING SETTINGS
-- Insert singleton row with no initial discount.
-- ==========================================

INSERT INTO public.billing_settings (id, yearly_discount_percentage)
VALUES ('platform', NULL)
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- SEED: PROJECT LOCALES
-- Registers all supported application locales.
-- ==========================================

INSERT INTO public.project_locales (code, label, is_default, sort_order)
VALUES
  ('en', 'English',  true,  0),
  ('tr', 'Türkçe',   false, 1),
  ('ru', 'Русский',  false, 2),
  ('de', 'Deutsch',  false, 3)
ON CONFLICT (code) DO NOTHING;

-- ==========================================
-- SEED: LEGAL DOCUMENTS
-- Placeholder content for all (type × locale) combinations.
-- Admins can update content via the /admin panel.
-- ==========================================

INSERT INTO public.legal_documents (type, locale, content)
VALUES
  ('terms',   'en', 'Terms of Service content coming soon.'),
  ('terms',   'tr', 'Kullanım Koşulları içeriği yakında eklenecek.'),
  ('terms',   'ru', 'Условия использования будут добавлены в ближайшее время.'),
  ('terms',   'de', 'Nutzungsbedingungen werden in Kürze hinzugefügt.'),
  ('privacy', 'en', 'Privacy Policy content coming soon.'),
  ('privacy', 'tr', 'Gizlilik Politikası içeriği yakında eklenecek.'),
  ('privacy', 'ru', 'Политика конфиденциальности будет добавлена в ближайшее время.'),
  ('privacy', 'de', 'Datenschutzrichtlinie wird in Kürze hinzugefügt.')
ON CONFLICT (type, locale) DO NOTHING;
