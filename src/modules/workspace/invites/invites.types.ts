import type { Role } from "@lib/rbac/types";

export type InviteStatus = "pending" | "accepted" | "expired" | "revoked";

export type Invite = {
  id: string;
  email: string;
  role: Role;
  workspace_id: string;
  token: string;
  status: InviteStatus;
  invited_by: string;
  // Audit fields
  accepted_at: string | null;
  accepted_by: string | null;
  revoked_at: string | null;
  revoked_by: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
};

// Invite with computedStatus resolved at the service layer.
// computedStatus reflects wall-clock expiry even when DB status is still 'pending'.
export type InviteWithComputed = Invite & { computedStatus: InviteStatus };

// Invite enriched with the inviter's display name, used in management UI.
export type InviteWithInviter = InviteWithComputed & {
  inviter_name: string | null;
  inviter_email: string | null;
};
