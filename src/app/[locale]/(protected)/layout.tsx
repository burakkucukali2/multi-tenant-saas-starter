import { AppError } from "@lib/server/errors";
import { createRequestContext } from "@lib/server/context";
import {
  isPlatformBoundUser,
  PLATFORM_ONBOARDING_PATH,
  TENANT_ONBOARDING_PATH,
} from "@modules/auth/auth.post-auth.service";
import { getProfileById, profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { isPlatformAdmin } from "@modules/admin/admin.repository";
import { userHasWorkspace } from "@modules/workspace/workspace.service";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { redirect } from "next/navigation";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  let supabase;
  let user;

  try {
    const ctx = await createRequestContext();
    supabase = ctx.supabase;
    user = ctx.user;
  } catch (err) {
    if (isRedirectError(err)) throw err;

    if (err instanceof AppError) {
      if (err.code === "ACCOUNT_BANNED") redirect("/banned");
      if (err.code === "ACCOUNT_DELETED") redirect("/deleted");
    }
    redirect("/login");
  }

  const email = user.email ?? undefined;
  const [profile, hasWorkspace, isAdmin, platformBound] = await Promise.all([
    getProfileById(supabase, user.id),
    userHasWorkspace(supabase, user.id),
    isPlatformAdmin(supabase, user.id),
    isPlatformBoundUser(supabase, user.id, email),
  ]);

  if (platformBound) {
    if (!isAdmin || (await profileNeedsPlatformOnboarding(supabase, user.id))) {
      redirect(PLATFORM_ONBOARDING_PATH);
    }
    redirect("/admin");
  }

  if (!profile || !hasWorkspace) {
    redirect(TENANT_ONBOARDING_PATH);
  }

  return <>{children}</>;
}
