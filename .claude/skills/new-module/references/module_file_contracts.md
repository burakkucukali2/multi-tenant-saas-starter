# Module File Contracts — Annotated Real Examples

All examples below are drawn directly from `src/modules/workspace/`.

---

## Import Path Reference

```typescript
// Database client type (first param in repository + service layers)
import type { IDatabaseClient } from "@services/interfaces/database";

// Server factories (only when not using createRequestContext — rare)
import { createServerServices } from "@services/server";

// Browser auth/storage (.client.ts files only)
import { browserAuthService } from "@services/browser";

// RBAC
import { requirePermission, hasPermission, hasAnyPermission } from "@lib/rbac";
import type { Role, NonOwnerRole, Permission } from "@lib/rbac/types";

// Request context (actions only)
import { createRequestContext } from "@lib/server/context";

// Error classes
import { AppError } from "@lib/server/errors";

// Utilities
import { cn } from "@lib/utils";
import { toast } from "@lib/toast";

// Path aliases that resolve:
// @lib/*        → src/lib/*
// @modules/*    → src/modules/*
// @services/*   → src/services/*
// @components/* → src/components/*
```

---

## types.ts — Annotated

```typescript
// src/modules/workspace/types.ts

import type { Role } from "@lib/rbac/types";

// Domain types — what a Workspace looks like in the app
export type Workspace = {
  id: string;
  name: string;
  slug: string;
};

// Database row shape (what Supabase returns from a join)
export type WorkspaceRow = {
  workspace: Workspace;
};

// A member as returned from the DB (profile join)
export type MemberRow = {
  id: string;
  user_id: string;
  role: Role;
  created_at: string;
  profile: {
    email: string;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
};

// Application-layer member shape (after mapping from MemberRow)
export type Member = {
  id: string;
  userId: string;
  role: Role;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
};
```

---

## {name}.repository.ts — Annotated

```typescript
// src/modules/workspace/workspace.repository.ts
import type { NonOwnerRole, Role } from "@lib/rbac/types";
import { MemberRow, Workspace, WorkspaceRow } from "@modules/workspace/types";
import type { IDatabaseClient } from "@services/interfaces/database";

type MembershipWithWorkspace = {
  user_id: string;
  role: Role;
  workspace: Workspace;
};

// ✅ Simple write — no return value needed
export async function updateWorkspaceName(
  supabase: IDatabaseClient,
  workspaceId: string,
  name: string
) {
  const { error } = await supabase.from("workspaces").update({ name }).eq("id", workspaceId);
  if (error) throw error;  // Always throw; never swallow
}

// ✅ Nullable single-row query — use .maybeSingle(), return null not wrapped error
export async function getWorkspaceBySlug(
  supabase: IDatabaseClient,
  userId: string,
  slug: string
): Promise<MembershipWithWorkspace | null> {
  const { data, error } = await supabase
    .from("memberships")
    .select(`user_id, role, workspace:workspaces!inner(id, name, slug)`)
    .eq("user_id", userId)
    .eq("workspace.slug", slug)
    .eq("workspace.is_banned", false)
    .maybeSingle();
  if (error) throw error;
  return data as MembershipWithWorkspace | null;  // cast to typed shape
}

// ✅ List query — returns array, never null
export async function getWorkspaceMembers(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<MemberRow[]> {
  const { data, error } = await supabase
    .from("memberships")
    .select(`id, user_id, role, created_at, profile:profiles!left(email, full_name, avatar_url)`)
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as MemberRow[];  // default to [] on empty result
}

// ✅ RPC call — use supabase.rpc()
export async function createWorkspaceRPC(
  supabase: IDatabaseClient,
  name: string,
  slug: string
) {
  const { data, error } = await supabase.rpc("create_workspace", {
    workspace_name: name,
    workspace_slug: slug,
  });
  if (error) throw error;
  return data as string;
}
```

---

## {name}.service.ts — Annotated

```typescript
// src/modules/workspace/workspace.service.ts
import { requirePermission } from "@lib/rbac";
import type { Role, NonOwnerRole } from "@lib/rbac/types";
import {
  createWorkspaceRPC,
  getMembershipById,
  getUserWorkspaces,
  removeMember,
  updateWorkspaceName,
} from "@modules/workspace/workspace.repository";
import type { IDatabaseClient } from "@services/interfaces/database";

// ✅ Simple service — validates input, calls repo
export async function updateWorkspaceNameService(
  supabase: IDatabaseClient,
  workspaceId: string,
  name: string
) {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Workspace name cannot be empty");  // plain Error, human-readable
  await updateWorkspaceName(supabase, workspaceId, trimmed);
}

// ✅ Service with complex business logic — checks rules before mutation
export async function removeMemberService(
  supabase: IDatabaseClient,
  params: {
    membershipId: string;
    currentUserId: string;
    currentUserRole: Role;
    workspaceId: string;
  }
) {
  const membership = await getMembershipById(supabase, params.membershipId);
  if (!membership) throw new Error("Membership not found");

  const isSelf = membership.user_id === params.currentUserId;

  if (isSelf && membership.role === "owner") {
    throw new Error("Owner cannot leave workspace");
  }

  if (!isSelf) {
    requirePermission(params.currentUserRole, "member:remove");
    // ↑ Acceptable inside service when permission depends on business logic
  }

  await removeMember(supabase, params.membershipId);
}
```

---

## {name}.actions.ts — Annotated

```typescript
// src/modules/workspace/workspace.action.ts
"use server";

import { requirePermission } from "@lib/rbac";
import type { Role, NonOwnerRole } from "@lib/rbac/types";
import { createRequestContext } from "@lib/server/context";
import {
  deleteworkspaceService,
  getWorkspaceMembersService,
  removeMemberService,
  updateMemberRoleService,
  updateWorkspaceNameService,
} from "@modules/workspace/workspace.service";

// ✅ Workspace-scoped action with RBAC
export async function deleteWorkspaceAction(slug: string, workspaceId: string) {
  const { supabase, membership } = await createRequestContext(slug);
  requirePermission(membership.role as Role, "workspace:delete");
  await deleteWorkspaceService(supabase, workspaceId);
}

// ✅ Workspace-scoped action — read (no permission check needed for read-only)
export async function getMembersAction(slug: string) {
  const { supabase, membership } = await createRequestContext(slug);
  return getWorkspaceMembersService(supabase, membership.workspace.id);
}

// ✅ User-scoped action (no workspace)
export async function getUserThingsAction() {
  const { supabase, user } = await createRequestContext();
  return getUserThingsService(supabase, user.id);
}
```

---

## hooks/use{Name}.ts — Annotated

```typescript
// src/modules/workspace/hooks/useWorkspace.ts
"use client";

import { useState } from "react";
import { toast } from "@lib/toast";
import {
  deleteWorkspaceAction,
  updateWorkspaceNameAction,
} from "@modules/workspace/workspace.action";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@/i18n/navigation";

interface UseWorkspaceOptions {
  slug: string;
  workspaceId: string;
  initialName: string;      // passed from SSR server component
  messages: {               // i18n strings passed as prop
    nameUpdated: string;
    nameUpdateFailed: string;
    deleteFailed: string;
  };
}

export function useWorkspace({ slug, workspaceId, initialName, messages }: UseWorkspaceOptions) {
  const router = useRouter();
  const [name, setName] = useState(initialName);

  const updateNameMutation = useMutation({
    mutationFn: () => updateWorkspaceNameAction(slug, workspaceId, name),
    onSuccess: () => toast.success(messages.nameUpdated),
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : messages.nameUpdateFailed, {
        id: "workspace-name-save",
      });
    },
  });

  return {
    name,
    onNameChange: (value: string) => {
      setName(value);
      updateNameMutation.reset();
    },
    saveName: () => updateNameMutation.mutate(),
    isDirty: name.trim() !== initialName,
    isValid: name.trim().length > 0,
    loading: {
      save: updateNameMutation.isPending,
    },
    error: {
      save: updateNameMutation.error?.message ?? null,  // string | null — always
    },
  };
}
```

---

## schema/{name}.schema.ts — Annotated

```typescript
// src/modules/{name}/schema/{name}.schema.ts
import { z } from "zod";

export const createThingSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
});

export type CreateThingInput = z.infer<typeof createThingSchema>;

export const updateThingSchema = createThingSchema.partial();
export type UpdateThingInput = z.infer<typeof updateThingSchema>;
```

Using schema in an action:
```typescript
export async function createThingAction(formData: FormData) {
  const { supabase, user } = await createRequestContext();
  const raw = Object.fromEntries(formData);
  const parsed = createThingSchema.safeParse(raw);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  return createThingService(supabase, parsed.data);
}
```
