import { createRequestContext } from "@lib/server/context";
import {
  isPlatformBoundUser,
  PLATFORM_ONBOARDING_PATH,
} from "@modules/auth/auth.post-auth.service";
import { isPlatformAdmin } from "@modules/admin/admin.repository";
import { profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { userHasWorkspace } from "@modules/workspace/workspace.service";
import { redirect } from "next/navigation";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user } = await createRequestContext();
  const email = user.email ?? undefined;

  if (await isPlatformBoundUser(supabase, user.id, email)) {
    if (await isPlatformAdmin(supabase, user.id)) {
      const needsProfile = await profileNeedsPlatformOnboarding(supabase, user.id);
      redirect(needsProfile ? PLATFORM_ONBOARDING_PATH : "/admin");
    }
    redirect(PLATFORM_ONBOARDING_PATH);
  }

  if (await userHasWorkspace(supabase, user.id)) {
    redirect("/workspaces");
  }

  return <>{children}</>;
}
