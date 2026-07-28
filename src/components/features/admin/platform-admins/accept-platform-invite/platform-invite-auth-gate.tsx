import { isInvalidRefreshTokenError } from "@lib/auth/invalid-session";
import { AcceptPlatformInvite } from "@components/features/admin/platform-admins/accept-platform-invite/accept-platform-invite";
import { PlatformAdminInviteAuth } from "@components/features/admin/platform-admins/accept-platform-invite/platform-admin-invite-auth";
import { redirect } from "@/i18n/navigation";
import { resolveAuthenticatedPlatformInviteDestination } from "@modules/auth/auth.platform-invite.service";
import { createServerServices } from "@services/server";
import { getActiveLocale } from "@lib/i18n/locale";

interface PlatformInviteAuthGateProps {
  token: string;
  email: string;
}

export async function PlatformInviteAuthGate({ token, email }: PlatformInviteAuthGateProps) {
  const locale = await getActiveLocale();
  const { db, auth } = await createServerServices();
  let user: { id: string; email?: string | null } | null = null;

  try {
    const { data, error } = await auth.getUser();
    if (error && isInvalidRefreshTokenError(error)) {
      await auth.signOut();
    } else {
      user = data?.user ?? null;
    }
  } catch (error) {
    if (isInvalidRefreshTokenError(error)) {
      await auth.signOut();
    }
  }

  if (!user) {
    return <PlatformAdminInviteAuth token={token} email={email} />;
  }

  const destination = await resolveAuthenticatedPlatformInviteDestination(
    db,
    user,
    email,
    locale
  );

  if (destination.kind === "redirect") {
    redirect({ href: destination.path, locale });
  }

  if (destination.kind === "wrong_account") {
    return (
      <AcceptPlatformInvite
        token={token}
        initialState={{ status: "wrong_account", userEmail: destination.userEmail }}
      />
    );
  }

  return <PlatformAdminInviteAuth token={token} email={email} />;
}
