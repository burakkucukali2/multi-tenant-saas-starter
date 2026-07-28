import { NonOwnerRole } from "@lib/rbac/types";

export type AddMemberFormState = {
  userId: string;
  role: NonOwnerRole;
  reason: string;
};
