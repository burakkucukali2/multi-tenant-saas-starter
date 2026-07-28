export interface PasswordResetToken {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: string;
  used_at: string | null;
  request_ip: string | null;
  created_at: string;
}

export interface PasswordHistoryEntry {
  id: string;
  user_id: string;
  password_hash: string;
  created_at: string;
}

export type PasswordResetTokenValidationResult =
  | { valid: true; userId: string; tokenId: string }
  | { valid: false; reason: "invalid" | "expired" | "used" };

export type RequestPasswordResetResult = { ok: true } | { ok: false; error: "rate_limited" };

export type CompletePasswordResetResult =
  | { ok: true }
  | {
      ok: false;
      error:
        | "invalid_token"
        | "expired_token"
        | "used_token"
        | "password_reused"
        | "weak_password"
        | "update_failed";
    };
