export interface OtpCode {
  id: string;
  user_id: string;
  code_hash: string;
  expires_at: string;
  attempts: number;
  created_at: string;
}

export type OtpPurpose = "enable_2fa" | "login";
