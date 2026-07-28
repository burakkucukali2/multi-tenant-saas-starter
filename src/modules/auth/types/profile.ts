export type Profile = {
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
  created_at: string;
};

export type ProfileAccountStatusRow = {
  is_banned: boolean;
  deleted_at: string | null;
};
