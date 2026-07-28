import type { LucideIcon } from "lucide-react";

export type UserMenuItemVariant = "default" | "danger" | "primary";

export type UserMenuItem = {
  id: string;
  label: string;
  icon?: LucideIcon;
  variant?: UserMenuItemVariant;
  hidden?: boolean;
  disabled?: boolean;
  allowConcurrent?: boolean;
  separatorBefore?: boolean;
  onSelect: () => Promise<void> | void;
};

export type UserAvatarMenuProfile = {
  displayName: string;
  email: string | null;
  fallbackLabel: string;
};
