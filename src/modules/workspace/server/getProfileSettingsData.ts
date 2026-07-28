import { getProfileById } from "@modules/auth/auth.service";
import { getTwoFactorStatusService } from "@modules/otp/otp.service";
import { createRequestContext } from "@lib/server/context";

export async function getProfileSettingsData(slug: string): Promise<{
  currentUserFullName: string | null;
  currentUserEmail: string | undefined;
  hasPasswordProvider: boolean;
  twoFactorEnabled: boolean;
}> {
  const ctx = await createRequestContext(slug);
  const currentUserId = ctx.user.id;

  const [profile, twoFactorEnabled] = await Promise.all([
    getProfileById(ctx.supabase, currentUserId),
    getTwoFactorStatusService(ctx.supabase, currentUserId),
  ]);

  return {
    currentUserFullName: profile?.full_name ?? null,
    currentUserEmail: ctx.user.email ?? undefined,
    hasPasswordProvider: ctx.user.identities?.some((i) => i.provider === "email") ?? false,
    twoFactorEnabled,
  };
}
