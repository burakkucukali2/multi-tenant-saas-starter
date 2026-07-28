import type { AdminWorkspaceMember } from "@modules/admin/types";

export const MEMBER_ROLES = ["owner", "admin", "member"] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export type DialogState =
  | { type: "idle" }
  | { type: "add" }
  | { type: "remove"; member: AdminWorkspaceMember }
  | { type: "changeRole"; member: AdminWorkspaceMember; newRole: MemberRole };
