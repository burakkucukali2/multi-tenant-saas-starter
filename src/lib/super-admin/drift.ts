import { normalizeAuthEmail } from "@lib/auth/normalize-email";
import { getSuperAdminEmail } from "@lib/super-admin/config";
import { getSuperAdminUserId } from "@lib/super-admin/bootstrap.repository";
import { createServiceRoleDatabaseClient } from "@services/index";

export async function warnSuperAdminConfigDrift(): Promise<void> {
  const designatedEmail = getSuperAdminEmail();
  if (!designatedEmail) return;

  const adminDb = createServiceRoleDatabaseClient();
  const superAdminUserId = await getSuperAdminUserId(adminDb);
  if (!superAdminUserId) return;

  const { data, error } = await adminDb
    .from("profiles")
    .select("email")
    .eq("id", superAdminUserId)
    .maybeSingle();

  if (error) return;

  const rawEmail = data?.email;
  const profileEmail = normalizeAuthEmail(typeof rawEmail === "string" ? rawEmail : undefined);
  if (!profileEmail) return;

  if (profileEmail !== designatedEmail) {
    console.warn(
      `[super-admin] SUPER_ADMIN_EMAIL_MISMATCH: env=${designatedEmail} profile=${profileEmail}`
    );
  }
}
