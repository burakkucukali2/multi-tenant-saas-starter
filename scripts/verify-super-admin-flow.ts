import { config } from "dotenv";
import { resolve } from "node:path";

import { establishAuthenticatedSession } from "@lib/super-admin/session-hooks";
import { resolvePostAuthDestination } from "@modules/auth/auth.post-auth.service";
import { createServiceRoleDatabaseClient } from "@services/index";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

async function main(): Promise<void> {
  const adminDb = createServiceRoleDatabaseClient();
  const { data: existingSuperAdmin, error: existingError } = await adminDb
    .from("platform_admins")
    .select("user_id")
    .eq("role", "super_admin")
    .maybeSingle();

  if (existingError) throw existingError;
  if (existingSuperAdmin?.user_id) {
    console.log(
      JSON.stringify({
        ok: true,
        skipped: true,
        reason: "super_admin_seat_occupied",
      })
    );
    return;
  }

  const probeEmail = `verify-super-admin-${Date.now()}@integration.local`;
  const probePassword = "VerifySuperAdmin123!";

  const { data: created, error: createError } = await adminDb.auth.admin.createUser({
    email: probeEmail,
    password: probePassword,
    email_confirm: true,
  });

  if (createError) throw createError;
  const userId = created.user?.id;
  if (!userId) throw new Error("Created user id missing.");

  const previousEmail = process.env.SUPER_ADMIN_EMAIL;
  process.env.SUPER_ADMIN_EMAIL = probeEmail;

  try {
    await establishAuthenticatedSession(adminDb, userId, probeEmail);

    const destination = await resolvePostAuthDestination(adminDb, userId, probeEmail, "en");
    if (destination !== "/admin" && destination !== "/platform-onboarding") {
      throw new Error(`Unexpected post-auth destination: ${destination}`);
    }

    const { data: platformAdmin, error: adminError } = await adminDb
      .from("platform_admins")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (adminError) throw adminError;
    if (platformAdmin?.role !== "super_admin") {
      throw new Error("Super admin row was not created.");
    }

    console.log(
      JSON.stringify({
        ok: true,
        destination,
        email: probeEmail,
        userId,
      })
    );
  } finally {
    process.env.SUPER_ADMIN_EMAIL = previousEmail;
    await adminDb.from("platform_admins").delete().eq("user_id", userId);
    await adminDb.from("admin_audit_logs").delete().eq("admin_id", userId);
    await adminDb.from("profiles").delete().eq("id", userId);
    await adminDb.auth.admin.deleteUser(userId);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
