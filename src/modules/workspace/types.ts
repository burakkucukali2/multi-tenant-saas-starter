import type { Role } from "@lib/rbac/types";

export type Workspace = {
  id: string;
  name: string;
  slug: string;
};

export type WorkspaceRow = {
  workspace: Workspace | null;
};

export type WorkspaceContext = {
  id: string;
  name: string;
  slug: string;
  role: Role;
};

export type MemberProfile = {
  email: string;
  full_name: string | null;
  avatar_url: string | null;
};

export type Member = {
  id: string;
  user_id: string;
  role: Role;
  created_at: string;
  profile: MemberProfile | null;
};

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
