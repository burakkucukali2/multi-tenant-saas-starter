import { cache } from "react";

import { getSessionPlatformAdminBootstrap } from "@modules/auth/auth.service";
import { createServerServices } from "@services/server";

export const loadAuthSessionBootstrap = cache(async () => {
  const { db, auth } = await createServerServices();
  return getSessionPlatformAdminBootstrap(auth, db);
});
