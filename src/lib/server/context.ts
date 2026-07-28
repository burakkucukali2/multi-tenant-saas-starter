import { cache } from "react";

import type { Role } from "@lib/rbac/types";
import { resolveWorkspaceCapabilities } from "@lib/rbac/capabilities";
import type { WorkspaceCapabilities } from "@lib/rbac/capabilities";
import { requireActiveProfile, requireUser } from "@lib/server/guard";
import { AppError } from "@lib/server/errors";
import type { Workspace } from "@modules/workspace/types";
import { getWorkspaceBySlug } from "@modules/workspace/workspace.repository";
import { createServerServices } from "@services/server";
import type { AuthUser } from "@services/interfaces/types";
import type { IDatabaseClient } from "@services/interfaces/database";

type BaseContext = {
  db: IDatabaseClient;
  supabase: IDatabaseClient;
  user: AuthUser;
};

type ContextWithoutWorkspace = BaseContext & {
  membership: null;
};

type ContextWithWorkspace = BaseContext & {
  membership: {
    workspace: Workspace;
    role: Role;
    capabilities: WorkspaceCapabilities;
  };
};

const createRequestContextCached = cache(
  async (
    slug?: string
  ): Promise<ContextWithoutWorkspace | ContextWithWorkspace> => {
    const { db, auth } = await createServerServices();
    const user = await requireUser(auth);

    await requireActiveProfile(db, user.id);

    if (!slug) {
      return { db, supabase: db, user, membership: null };
    }

    const membership = await getWorkspaceBySlug(db, user.id, slug);

    if (!membership) throw new AppError("Forbidden", 403);

    return {
      db,
      supabase: db,
      user,
      membership: {
        workspace: membership.workspace,
        role: membership.role,
        capabilities: resolveWorkspaceCapabilities(membership.role),
      },
    };
  }
);

export async function createRequestContext(): Promise<ContextWithoutWorkspace>;
export async function createRequestContext(slug: string): Promise<ContextWithWorkspace>;
export async function createRequestContext(
  slug?: string
): Promise<ContextWithoutWorkspace | ContextWithWorkspace> {
  return createRequestContextCached(slug);
}
