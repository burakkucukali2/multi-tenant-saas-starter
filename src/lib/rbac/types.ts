export type Role = "owner" | "admin" | "member";

export type NonOwnerRole = Exclude<Role, "owner">;

export type Permission =
  | "member:invite"
  | "member:remove"
  | "member:updateRole"
  | "archived:delete"
  | "workspace:delete"
  | "workspace:update"
  | "workspace:manageBilling";
