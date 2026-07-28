export type SigninErrorCode = "invalidCredentials" | "emailNotVerified" | "tooManyRequests" | "unexpected";
export type SignupErrorCode = "emailAlreadyExists" | "weakPassword" | "unexpected";

export function mapSigninError(code: string, message: string): SigninErrorCode {
  const msg = message.toLowerCase();
  if (code === "400" || msg.includes("invalid")) return "invalidCredentials";
  if (msg.includes("email not confirmed")) return "emailNotVerified";
  if (msg.includes("too many")) return "tooManyRequests";
  return "unexpected";
}

export function mapSignupError(message: string): SignupErrorCode {
  const msg = message.toLowerCase();
  if (
    msg.includes("already registered") ||
    msg.includes("already exists") ||
    msg.includes("user already registered")
  )
    return "emailAlreadyExists";
  if (msg.includes("weak") || msg.includes("password")) return "weakPassword";
  return "unexpected";
}

export function mapTotpError(message: string): "invalidCode" | "unexpected" {
  const msg = message.toLowerCase();
  if (msg.includes("invalid") || msg.includes("expired")) return "invalidCode";
  return "unexpected";
}
