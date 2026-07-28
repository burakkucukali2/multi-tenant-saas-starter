import type { AddMemberFormState } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/add-member-dialog/types";
import { NonOwnerRole } from "@lib/rbac/types";

export const ADD_MEMBER_INITIAL_STATE: AddMemberFormState = {
  userId: "",
  role: "member",
  reason: "",
};

export const ADD_ROLE_OPTIONS: { value: NonOwnerRole; label: string }[] = [
  { value: "member", label: "Member" },
  { value: "admin", label: "Admin" },
];

export const FORM_FIELDS: {
  key: keyof AddMemberFormState;
  label: string;
  hint?: string;
  placeholder: string;
  type: "input" | "select" | "textarea";
  optional?: boolean;
}[] = [
  {
    key: "userId",
    label: "User ID",
    hint: "The UUID of the user from the Users table.",
    placeholder: "Paste user UUID...",
    type: "input",
  },
  {
    key: "role",
    label: "Role",
    placeholder: "",
    type: "select",
  },
  {
    key: "reason",
    label: "Reason",
    placeholder: "Why is this member being added...",
    type: "textarea",
    optional: true,
  },
];
