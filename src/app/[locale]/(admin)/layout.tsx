import { AdminCapabilitiesProvider } from "@components/layout/admin/admin-capabilities-provider";
import { AdminShell } from "@components/layout/admin/admin-shell";
import { createAdminContext } from "@lib/server/admin-context";
import { AppError } from "@lib/server/errors";
import { profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let capabilities: Awaited<ReturnType<typeof createAdminContext>>["capabilities"];

  try {
    const { supabase, user, capabilities: adminCapabilities } = await createAdminContext();
    if (await profileNeedsPlatformOnboarding(supabase, user.id)) {
      redirect("/platform-onboarding");
    }
    capabilities = adminCapabilities;
  } catch (err) {
    if (err instanceof AppError) {
      if (err.status === 401) {
        redirect("/login");
      }
      redirect("/");
    }

    if (process.env.NODE_ENV === "development") {
      throw err;
    }
    redirect("/");
  }

  return (
    <AdminCapabilitiesProvider capabilities={capabilities}>
      <AdminShell>{children}</AdminShell>
    </AdminCapabilitiesProvider>
  );
}
