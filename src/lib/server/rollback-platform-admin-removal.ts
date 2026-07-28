import type { PlatformAdminRemovalSnapshot } from "@modules/platform-admins/platform-admin-removal-snapshot";
import { createServiceRoleDatabaseClient } from "@services/index";

export async function rollbackPlatformAdminRemoval(
  snapshot: PlatformAdminRemovalSnapshot
): Promise<void> {
  const serviceClient = createServiceRoleDatabaseClient();
  const { error: profileError } = await serviceClient.from("profiles").upsert(snapshot.profile, {
    onConflict: "id",
  });
  if (profileError) {
    console.error(
      `[rollbackPlatformAdminRemoval] profile restore failed for ${snapshot.profile.id}:`,
      profileError.message
    );
    throw new Error("PLATFORM_ADMIN_ROLLBACK_FAILED");
  }

  const { error: adminError } = await serviceClient
    .from("platform_admins")
    .upsert(snapshot.platformAdmin, { onConflict: "id" });
  if (adminError) {
    console.error(
      `[rollbackPlatformAdminRemoval] platform_admins restore failed for ${snapshot.platformAdmin.id}:`,
      adminError.message
    );
    throw new Error("PLATFORM_ADMIN_ROLLBACK_FAILED");
  }
}
