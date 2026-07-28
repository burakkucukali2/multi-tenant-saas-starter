import { warnSuperAdminConfigDrift } from "@lib/super-admin/drift";
import { tryBootstrapSuperAdminService } from "@lib/super-admin/bootstrap.service";
import { ensureAuthProfileService } from "@modules/auth/auth.service";
import type { IDatabaseClient } from "@services/interfaces/database";

export async function establishAuthenticatedSession(
  db: IDatabaseClient,
  userId: string,
  email: string | undefined
): Promise<void> {
  await ensureAuthProfileService(db, userId, email);
  await tryBootstrapSuperAdminService(userId, email);
  await warnSuperAdminConfigDrift();
}
