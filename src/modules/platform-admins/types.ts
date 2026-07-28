import type { PlatformRole } from "@lib/rbac/platform";

export type PlatformAdminStatus = "active" | "disabled";

export type PlatformAdminRow = {
  id: string;
  user_id: string;
  role: PlatformRole;
  created_at: string;
  created_by: string | null;
  disabled_at: string | null;
  invited_by: string | null;
  accepted_at: string | null;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_by_email: string | null;
  created_by_name: string | null;
  invited_by_email: string | null;
  invited_by_name: string | null;
  last_activity_at: string | null;
};

export type PlatformAdminListResult = {
  total: number;
  admins: PlatformAdminRow[];
};

export type PlatformAdminInvite = {
  id: string;
  email: string;
  role: PlatformRole;
  status: "pending" | "accepted" | "expired" | "revoked";
  invited_by: string;
  accepted_at: string | null;
  accepted_by: string | null;
  revoked_at: string | null;
  revoked_by: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
  inviter_email?: string | null;
  inviter_name?: string | null;
};

export type PlatformAdminInviteWithComputed = PlatformAdminInvite & {
  computedStatus: PlatformAdminInvite["status"];
};

export type PlatformAdminInviteListResult = {
  total: number;
  invites: PlatformAdminInvite[];
};
