import {
  isPlatformBoundUser,
  TENANT_ONBOARDING_PATH,
} from "@modules/auth/auth.post-auth.service";
import { ensureAuthProfileService, profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { isPlatformAdmin } from "@modules/admin/admin.repository";
import { createRequestContext } from "@lib/server/context";
import { redirect } from "next/navigation";

export default async function PlatformOnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, user } = await createRequestContext();
  const email = user.email ?? undefined;

  await ensureAuthProfileService(supabase, user.id, email);

  if (!(await isPlatformBoundUser(supabase, user.id, email))) {
    redirect(TENANT_ONBOARDING_PATH);
  }

  const isAdmin = await isPlatformAdmin(supabase, user.id);
  if (isAdmin && !(await profileNeedsPlatformOnboarding(supabase, user.id))) {
    redirect("/admin");
  }

  return <>{children}</>;
}
