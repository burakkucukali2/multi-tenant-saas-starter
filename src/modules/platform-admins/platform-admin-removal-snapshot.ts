import type { PlatformRole } from "@lib/rbac/platform";

export type PlatformAdminRemovalSnapshot = {
  platformAdmin: {
    id: string;
    user_id: string;
    role: PlatformRole;
    created_by: string | null;
    invited_by: string | null;
    accepted_at: string | null;
    disabled_at: string | null;
    created_at: string;
  };
  profile: {
    id: string;
    email: string;
    full_name: string | null;
    avatar_url: string | null;
    two_factor_enabled: boolean;
    is_banned: boolean;
    banned_at: string | null;
    banned_by: string | null;
    ban_reason: string | null;
    deleted_at: string | null;
    created_at: string | null;
  };
};
