type AuthErrorLike = {
  code?: string;
  message?: string;
  status?: number;
};

export function isInvalidRefreshTokenError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const authError = error as AuthErrorLike;
  if (authError.code === "refresh_token_not_found") return true;
  const message = authError.message?.toLowerCase() ?? "";
  return message.includes("refresh token not found") || message.includes("invalid refresh token");
}
