import { createServiceRoleAuthAdminService } from "@services/index";

function isAuthUserNotFound(message: string): boolean {
  const lower = message.toLowerCase();
  return lower.includes("not found") || lower.includes("user not found");
}

export async function deleteAuthUserById(userId: string): Promise<void> {
  const authAdmin = createServiceRoleAuthAdminService();
  const { error } = await authAdmin.deleteUser(userId, false);
  if (!error) return;

  if (isAuthUserNotFound(error.message)) return;

  console.error(`[deleteAuthUserById] auth.admin.deleteUser failed for ${userId}:`, error.message);
  throw new Error("AUTH_USER_DELETE_FAILED");
}
