import { createHash, randomBytes } from "crypto";

export function generateInviteToken(): string {
  return randomBytes(32).toString("hex");
}

export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function getInviteExpiry(): Date {
  const d = new Date();
  d.setHours(d.getHours() + 48);
  return d;
}
