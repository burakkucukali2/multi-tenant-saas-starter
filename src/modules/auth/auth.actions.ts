"use server";

import { getActiveLocale, getLocalizedPath } from "@lib/i18n/locale";
import {
  isPlatformBoundUser,
  PLATFORM_ONBOARDING_PATH,
  resolvePostAuthDestination,
} from "@modules/auth/auth.post-auth.service";
import { establishAuthenticatedSession } from "@lib/super-admin/session-hooks";
import {
  completeProfileService,
  getProfileAccountStatusService,
  updateProfileService,
} from "@modules/auth/auth.service";
import { isPlatformAdmin } from "@modules/admin/admin.repository";
import {
  hasPendingPlatformAdminInviteByEmail,
  resolvePendingPlatformInviteService,
} from "@modules/platform-admins/platform-admins.service";
import {
  buildPlatformOnboardingSchema,
  type PlatformOnboardingFieldErrors,
} from "@modules/auth/schema/platform-onboarding.schema";
import {
  buildOnboardingSchema,
  type OnboardingFieldErrors,
} from "@modules/auth/schema/onboarding.schema";
import {
  getOnboardingValidationMessages,
  getPlatformOnboardingValidationMessages,
  getProfileValidationMessages,
} from "@lib/schemas/server-validation-messages";
import { createWorkspaceService } from "@modules/workspace/workspace.service";
import { createServerServices } from "@services/server";
import { createServiceRoleAuthAdminService } from "@services/index";
import { redirect } from "next/navigation";

import { normalizeAuthEmail } from "@lib/auth/normalize-email";
import { isSuperAdminDesignatedEmail } from "@lib/super-admin/config";
import { isSuperAdminUser } from "@lib/super-admin/bound";
import { sendVerificationEmail } from "@lib/email/resend";
import { createRequestContext } from "@lib/server/context";
import { AppError } from "@lib/server/errors";
import { requireUser } from "@lib/server/guard";
import { assertPendingPlatformInviteEmailService } from "@modules/platform-admins/platform-admins.service";

type ProfileStatusResult =
  | { status: "active" }
  | { status: "banned" }
  | { status: "deleted" }
  | { status: "unauthenticated" };

export async function ensureAuthProfileAction(): Promise<void> {
  try {
    const { supabase, user } = await createRequestContext();
    await establishAuthenticatedSession(supabase, user.id, user.email ?? undefined);
  } catch {
    return;
  }
}

export async function getProfileStatusAction(): Promise<ProfileStatusResult> {
  try {
    const { db, auth } = await createServerServices();
    const user = await requireUser(auth);
    const accountStatus = await getProfileAccountStatusService(db, user.id);

    if (accountStatus === "missing") return { status: "active" };
    if (accountStatus === "deleted") return { status: "deleted" };
    if (accountStatus === "banned") return { status: "banned" };

    return { status: "active" };
  } catch (err) {
    if (err instanceof AppError) {
      if (err.status === 401) return { status: "unauthenticated" };
      if (err.code === "ACCOUNT_DELETED") return { status: "deleted" };
      if (err.code === "ACCOUNT_BANNED") return { status: "banned" };
    }
    throw err;
  }
}

export async function checkIsPlatformAdminAction(): Promise<boolean> {
  try {
    const { db, auth } = await createServerServices();
    const user = await requireUser(auth);
    return await isPlatformAdmin(db, user.id);
  } catch {
    return false;
  }
}

export type SignInWithEmailResult =
  | { status: "ok"; redirect: string }
  | {
      status: "error";
      code: "unknown" | "email_mismatch" | "invite_invalid" | "invite_expired";
      message: string;
    };

export async function validatePlatformInviteBeforeSignInAction(
  platformInviteToken: string,
  email: string
): Promise<SignInWithEmailResult | { status: "ok" }> {
  if (isSuperAdminDesignatedEmail(email)) {
    return {
      status: "error",
      code: "invite_invalid",
      message: "SUPER_ADMIN_EMAIL_RESERVED",
    };
  }

  try {
    const { db } = await createServerServices();
    await assertPendingPlatformInviteEmailService(db, platformInviteToken, email);
    return { status: "ok" };
  } catch (err: unknown) {
    const code =
      err instanceof Error && err.message === "EMAIL_MISMATCH"
        ? "email_mismatch"
        : err instanceof Error && err.message === "INVITE_EXPIRED"
          ? "invite_expired"
          : "invite_invalid";
    return {
      status: "error",
      code,
      message: err instanceof Error ? err.message : "Invite invalid.",
    };
  }
}

export async function resolveAuthenticatedSignInRedirectAction(
  email: string,
  platformInviteToken?: string
): Promise<SignInWithEmailResult> {
  try {
    const { db, auth } = await createServerServices();
    const user = await requireUser(auth);
    const locale = await getActiveLocale();

    if (platformInviteToken) {
      const authEmail = normalizeAuthEmail(user.email);
      const invite = await assertPendingPlatformInviteEmailService(
        db,
        platformInviteToken,
        authEmail ?? email
      );
      if (!authEmail || normalizeAuthEmail(invite.email) !== authEmail) {
        return { status: "error", code: "email_mismatch", message: "EMAIL_MISMATCH" };
      }
      await establishAuthenticatedSession(db, user.id, user.email ?? undefined);
      return {
        status: "ok",
        redirect: getLocalizedPath(PLATFORM_ONBOARDING_PATH, locale),
      };
    }

    await establishAuthenticatedSession(db, user.id, user.email ?? undefined);
    const redirectTo = await resolvePostAuthDestination(
      db,
      user.id,
      user.email ?? undefined,
      locale
    );

    return { status: "ok", redirect: redirectTo };
  } catch {
    return { status: "error", code: "unknown", message: "Sign in failed." };
  }
}

export async function signInWithEmailAction(
  email: string,
  password: string,
  platformInviteToken?: string
): Promise<SignInWithEmailResult> {
  try {
    const { auth } = await createServerServices();

    if (platformInviteToken) {
      const validation = await validatePlatformInviteBeforeSignInAction(
        platformInviteToken,
        email
      );
      if (validation.status === "error") {
        return validation;
      }
    }

    const { error } = await auth.signInWithPassword({ email, password });

    if (error) {
      return { status: "error", code: "unknown", message: error.message };
    }

    return resolveAuthenticatedSignInRedirectAction(email, platformInviteToken);
  } catch {
    return { status: "error", code: "unknown", message: "Sign in failed." };
  }
}

export type SignupActionResult =
  | { status: "verification_required" }
  | { status: "ok"; redirect: string }
  | {
      status: "error";
      code:
        | "weak_password"
        | "email_exists"
        | "unexpected"
        | "email_mismatch"
        | "invite_invalid"
        | "invite_expired";
      message: string;
    };

export async function signUpWithEmailAction(
  email: string,
  password: string,
  platformInviteToken?: string
): Promise<SignupActionResult> {
  try {
    const locale = await getActiveLocale();
    const authAdmin = createServiceRoleAuthAdminService();
    const { db, auth } = await createServerServices();

    if (platformInviteToken) {
      if (isSuperAdminDesignatedEmail(email)) {
        return {
          status: "error",
          code: "invite_invalid",
          message: "SUPER_ADMIN_EMAIL_RESERVED",
        };
      }

      try {
        await assertPendingPlatformInviteEmailService(db, platformInviteToken, email);
      } catch (err: unknown) {
        const code =
          err instanceof Error && err.message === "EMAIL_MISMATCH"
            ? "email_mismatch"
            : err instanceof Error && err.message === "INVITE_EXPIRED"
              ? "invite_expired"
              : "invite_invalid";
        return {
          status: "error",
          code,
          message: err instanceof Error ? err.message : "Invite invalid.",
        };
      }

      const { error: createError } = await authAdmin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (createError) {
        const msg = createError.message.toLowerCase();
        if (msg.includes("weak") || (msg.includes("password") && !msg.includes("already"))) {
          return { status: "error", code: "weak_password", message: createError.message };
        }
        if (!msg.includes("already") && !msg.includes("user already registered")) {
          return { status: "error", code: "unexpected", message: createError.message };
        }
      }

      await auth.signOut();
      const { error: signInError } = await auth.signInWithPassword({ email, password });
      if (signInError) {
        const signInMsg = signInError.message.toLowerCase();
        if (signInMsg.includes("invalid") || signInMsg.includes("credentials")) {
          return { status: "error", code: "email_exists", message: signInError.message };
        }
        return { status: "error", code: "unexpected", message: signInError.message };
      }

      const user = await requireUser(auth);
      await establishAuthenticatedSession(db, user.id, user.email ?? undefined);
      return {
        status: "ok",
        redirect: getLocalizedPath(PLATFORM_ONBOARDING_PATH, locale),
      };
    }

    const { error: createError } = await authAdmin.createUser({
      email,
      password,
      email_confirm: false,
    });

    if (createError) {
      const msg = createError.message.toLowerCase();
      if (msg.includes("weak") || (msg.includes("password") && !msg.includes("already"))) {
        return { status: "error", code: "weak_password", message: createError.message };
      }
      if (msg.includes("already") || msg.includes("user already registered")) {
        return { status: "error", code: "email_exists", message: createError.message };
      }
      return { status: "error", code: "unexpected", message: createError.message };
    }

    const loginUrl = new URL(
      getLocalizedPath("/login", locale),
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    );

    const { data: linkData, error: linkError } = await authAdmin.generateLink({
      type: "signup",
      email,
      password,
      options: { redirectTo: loginUrl.toString() },
    });

    if (!linkError && linkData?.properties?.action_link) {
      await sendVerificationEmail({
        to: email,
        verificationUrl: linkData.properties.action_link,
        locale,
      });
    }

    return { status: "verification_required" };
  } catch {
    return { status: "error", code: "unexpected", message: "Signup failed." };
  }
}

export type OnboardingActionResult = { errors: OnboardingFieldErrors } | { error: string } | null;

export async function completeOnboardingAction(
  _prev: OnboardingActionResult,
  formData: FormData
): Promise<OnboardingActionResult> {
  const validationMessages = await getOnboardingValidationMessages();
  const parsed = buildOnboardingSchema(validationMessages).safeParse({
    full_name: formData.get("full_name"),
    workspace_name: formData.get("workspace_name"),
  });

  if (!parsed.success) {
    const errors: OnboardingFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof OnboardingFieldErrors;
      if (!errors[key]) errors[key] = issue.message;
    }
    return { errors };
  }

  const { full_name, workspace_name } = parsed.data;

  try {
    const { supabase, user } = await createRequestContext();
    const email = user.email ?? undefined;

    if (await isPlatformBoundUser(supabase, user.id, email)) {
      return { error: "Forbidden" };
    }

    await completeProfileService(supabase, user.id, user.email!, full_name);
    const workspace = await createWorkspaceService(supabase, workspace_name);
    redirect(`/workspaces/${workspace.slug}`);
  } catch (err) {
    if (err instanceof AppError) return { error: err.message };
    throw err;
  }

  return null;
}

export type UpdateProfileResult = { error: string } | null;

export type PlatformOnboardingActionResult =
  | { errors: PlatformOnboardingFieldErrors }
  | { error: string }
  | null;

export async function completePlatformOnboardingAction(
  _prev: PlatformOnboardingActionResult,
  formData: FormData
): Promise<PlatformOnboardingActionResult> {
  const validationMessages = await getPlatformOnboardingValidationMessages();
  const parsed = buildPlatformOnboardingSchema(validationMessages).safeParse({
    full_name: formData.get("full_name"),
    preferred_locale: formData.get("preferred_locale") || undefined,
  });

  if (!parsed.success) {
    const errors: PlatformOnboardingFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof PlatformOnboardingFieldErrors;
      if (!errors[key]) errors[key] = issue.message;
    }
    return { errors };
  }

  try {
    const { supabase, user } = await createRequestContext();
    const email = user.email ?? undefined;
    const hasPendingInvite =
      !!email && (await hasPendingPlatformAdminInviteByEmail(email));
    const isAdmin = await isPlatformAdmin(supabase, user.id);
    const isSuperAdmin = await isSuperAdminUser(supabase, user.id);

    if (!hasPendingInvite && !isAdmin) {
      return { error: "Forbidden" };
    }

    await completeProfileService(supabase, user.id, user.email!, parsed.data.full_name);

    if (hasPendingInvite && email && !isSuperAdmin) {
      const accepted = await resolvePendingPlatformInviteService(
        supabase,
        user.id,
        email
      );
      if (!accepted) {
        return { error: "Forbidden" };
      }
    }

    const targetLocale = parsed.data.preferred_locale ?? (await getActiveLocale());
    redirect(getLocalizedPath("/admin", targetLocale));
  } catch (err) {
    if (err instanceof AppError) return { error: err.message };
    throw err;
  }

  return null;
}

export async function updateProfileAction({
  fullName,
}: {
  fullName: string;
}): Promise<UpdateProfileResult> {
  const trimmed = fullName.trim();
  if (trimmed.length < 2) {
    const validationMessages = await getProfileValidationMessages();
    return { error: validationMessages.fullNameMin };
  }

  try {
    const { supabase, user } = await createRequestContext();
    await updateProfileService(supabase, user.id, trimmed);
    return null;
  } catch (err) {
    if (err instanceof AppError) return { error: err.message };
    return { error: "Failed to update profile." };
  }
}
