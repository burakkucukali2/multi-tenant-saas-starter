import {
  assertPlatformPermission,
  resolvePlatformCapabilities,
} from "@lib/rbac/platform";
import type {
  PlatformCapabilities,
  PlatformPermission,
  PlatformRole,
} from "@lib/rbac/platform";
import { AppError } from "@lib/server/errors";
import { requireActiveProfile, requireUser } from "@lib/server/guard";
import { getPlatformAdminRole } from "@modules/admin/admin.repository";
import { createServerServices } from "@services/server";
import type { IDatabaseClient } from "@services/interfaces/database";
import type { AuthUser } from "@services/interfaces/types";

export type AdminContext = {
  db: IDatabaseClient;
  supabase: IDatabaseClient;
  user: AuthUser;
  role: PlatformRole;
  capabilities: PlatformCapabilities;
};

export async function createAdminContext(): Promise<AdminContext> {
  const { db, auth } = await createServerServices();
  const user = await requireUser(auth);
  await requireActiveProfile(db, user.id);

  const role = await getPlatformAdminRole(db, user.id);

  if (!role) {
    throw new AppError("Forbidden", 403);
  }

  return {
    db,
    supabase: db,
    user,
    role,
    capabilities: resolvePlatformCapabilities(role),
  };
}

export async function createAdminContextWithPermission(
  permission: PlatformPermission
): Promise<AdminContext> {
  try {
    const ctx = await createAdminContext();
    assertPlatformPermission(ctx.role, permission);
    return ctx;
  } catch (err) {
    if (err instanceof AppError) {
      throw new Error(err.message);
    }
    throw err;
  }
}
