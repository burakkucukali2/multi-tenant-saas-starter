import { deleteAuthUserById } from "@lib/server/delete-auth-user";

export async function hardDeleteUserWithAuth(
  purgeAppData: () => Promise<string>
): Promise<void> {
  const userId = await purgeAppData();
  await deleteAuthUserById(userId);
}
