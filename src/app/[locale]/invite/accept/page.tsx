import { AcceptPlatformInvite } from "@components/features/admin/platform-admins/accept-platform-invite/accept-platform-invite";
import { PlatformInviteAuthGate } from "@components/features/admin/platform-admins/accept-platform-invite/platform-invite-auth-gate";
import {
  AcceptInvite,
  type AcceptInviteInitialState,
} from "@components/features/settings/members/accept-invite";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { createRequestContext } from "@lib/server/context";
import { AppError } from "@lib/server/errors";
import {
  isPlatformBoundUser,
  PLATFORM_ONBOARDING_PATH,
} from "@modules/auth/auth.post-auth.service";
import { profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { isPlatformAdmin } from "@modules/admin/admin.repository";
import { validatePlatformAdminInviteTokenService } from "@modules/platform-admins/platform-admins.service";
import { validateInviteTokenService } from "@modules/workspace/invites/invites.service";
import { createServerDatabaseClient } from "@services/server";
import { redirect } from "next/navigation";

type InviteAcceptPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: InviteAcceptPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "inviteAccept" });
}

function buildInitialState(
  invite: { email: string; computedStatus: string },
  userEmail: string
): AcceptInviteInitialState {
  if (invite.computedStatus === "revoked") return { status: "revoked" };
  if (invite.computedStatus === "expired") return { status: "expired" };
  if (invite.computedStatus === "accepted") return { status: "used" };
  if (userEmail !== invite.email.toLowerCase()) {
    return { status: "wrong_account", userEmail };
  }
  return { status: "valid", inviteEmail: invite.email };
}

export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; type?: string }>;
}) {
  const { token, type } = await searchParams;

  if (!token) redirect("/");

  const isPlatform = type === "platform";
  const next = `/invite/accept?token=${token}${isPlatform ? "&type=platform" : ""}`;

  if (isPlatform) {
    const anonSupabase = await createServerDatabaseClient();
    let platformInvite;
    try {
      platformInvite = await validatePlatformAdminInviteTokenService(anonSupabase, token);
    } catch {
      return <AcceptPlatformInvite token={token} initialState={{ status: "not_found" }} />;
    }

    if (platformInvite.computedStatus !== "pending") {
      const terminalState: AcceptInviteInitialState =
        platformInvite.computedStatus === "revoked"
          ? { status: "revoked" }
          : platformInvite.computedStatus === "expired"
            ? { status: "expired" }
            : { status: "used" };
      return <AcceptPlatformInvite token={token} initialState={terminalState} />;
    }

    return <PlatformInviteAuthGate token={token} email={platformInvite.email} />;
  }

  let user;
  let supabase;
  try {
    const ctx = await createRequestContext();
    user = ctx.user;
    supabase = ctx.supabase;
  } catch (err) {
    if (err instanceof AppError && err.status === 401) {
      redirect(`/login?next=${encodeURIComponent(next)}`);
    }
    redirect("/login");
  }

  if (await isPlatformBoundUser(supabase, user.id, user.email ?? undefined)) {
    if (await isPlatformAdmin(supabase, user.id)) {
      const needsProfile = await profileNeedsPlatformOnboarding(supabase, user.id);
      redirect(needsProfile ? PLATFORM_ONBOARDING_PATH : "/admin");
    }
    redirect(PLATFORM_ONBOARDING_PATH);
  }

  let initialState: AcceptInviteInitialState;
  const userEmail = user.email?.toLowerCase() ?? "";

  try {
    const invite = await validateInviteTokenService(supabase, token);
    initialState = buildInitialState(invite, userEmail);
  } catch {
    initialState = { status: "not_found" };
  }

  return <AcceptInvite token={token} initialState={initialState} />;
}
