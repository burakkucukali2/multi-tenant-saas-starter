import { isInvalidRefreshTokenError } from "@lib/auth/invalid-session";
import type { IAuthService } from "@services/interfaces/auth";
import type { IDatabaseClient } from "@services/interfaces/database";
import type { AuthUser } from "@services/interfaces/types";
import { createMiddlewareServices } from "@services/index";
import { NextRequest, NextResponse } from "next/server";

export async function updateSession(request: NextRequest): Promise<{
  db: IDatabaseClient;
  auth: IAuthService;
  user: AuthUser | null;
  response: NextResponse;
}> {
  const { db, auth, response: initialResponse } = await createMiddlewareServices(request);
  const response = initialResponse;

  try {
    const { data, error } = await auth.getUser();
    const user: AuthUser | null = data?.user ?? null;

    if (error && isInvalidRefreshTokenError(error)) {
      await auth.signOut();
      return { db, auth, user: null, response };
    }

    return { db, auth, user, response };
  } catch (error) {
    if (isInvalidRefreshTokenError(error)) {
      await auth.signOut();
    }
    return { db, auth, user: null, response };
  }
}
