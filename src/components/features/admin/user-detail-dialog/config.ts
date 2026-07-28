import type { PlatformCapability } from "@lib/rbac/platform";
import type { AdminUserDetail } from "@modules/admin/types";

type Profile = AdminUserDetail["profile"];

export type ActionKey = "ban" | "unban" | "softDelete" | "restore" | "hardDelete";

export const USER_ACTION_CAPABILITY: Record<ActionKey, PlatformCapability> = {
  ban: "banUsers",
  unban: "banUsers",
  softDelete: "deleteUsers",
  restore: "updateUsers",
  hardDelete: "deleteUsers",
};

export interface ActionConfig {
  key: ActionKey;
  label: string;
  loadingLabel: string;
  /** Return true when the button should be rendered */
  visible: (profile: Profile) => boolean;
  requireReason?: boolean;
  reasonPlaceholder?: string;
  confirmTitle: string;
  confirmDescription: (email: string) => string;
  confirmLabel: string;
  confirmVariant: "default" | "destructive";
  /** Tailwind classes applied to the trigger button */
  buttonClassName?: string;
}

const isActive = (p: Profile) => !p.deleted_at;
const isDeleted = (p: Profile) => !!p.deleted_at;

export const USER_ACTION_CONFIGS: ActionConfig[] = [
  {
    key: "unban",
    label: "Unban User",
    loadingLabel: "Unbanning...",
    visible: (p) => isActive(p) && p.is_banned,
    confirmTitle: "Unban User",
    confirmDescription: (email) => `This will restore access for ${email}.`,
    confirmLabel: "Unban User",
    confirmVariant: "default",
  },
  {
    key: "ban",
    label: "Ban User",
    loadingLabel: "Banning...",
    visible: (p) => isActive(p) && !p.is_banned,
    reasonPlaceholder: "Reason for ban (optional)...",
    confirmTitle: "Ban User",
    confirmDescription: (email) =>
      `This will ban ${email}. They will lose access to the platform.`,
    confirmLabel: "Ban User",
    confirmVariant: "destructive",
  },
  {
    key: "softDelete",
    label: "Soft Delete",
    loadingLabel: "Deleting...",
    visible: isActive,
    requireReason: true,
    reasonPlaceholder: "Reason for soft deletion (required)...",
    confirmTitle: "Soft Delete User",
    confirmDescription: (email) =>
      `${email} will be hidden from all queries and blocked from signing in. Their data is preserved and the account can be restored at any time.`,
    confirmLabel: "Soft Delete",
    confirmVariant: "destructive",
    buttonClassName:
      "border-amber-500/40 text-amber-600 hover:bg-amber-50 hover:text-amber-700 dark:hover:bg-amber-950/30",
  },
  {
    key: "restore",
    label: "Restore User",
    loadingLabel: "Restoring...",
    visible: isDeleted,
    reasonPlaceholder: "Reason for restore (optional)...",
    confirmTitle: "Restore User",
    confirmDescription: (email) =>
      `This will restore ${email} to full active status. All memberships and data are intact.`,
    confirmLabel: "Restore User",
    confirmVariant: "default",
    buttonClassName:
      "border-green-500/40 text-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-950/30",
  },
  {
    key: "hardDelete",
    label: "Hard Delete",
    loadingLabel: "Deleting...",
    // Always visible
    visible: () => true,
    requireReason: true,
    reasonPlaceholder: "Reason for permanent deletion (required)...",
    confirmTitle: "Hard Delete User",
    confirmDescription: (email) =>
      `This will permanently delete ${email}, all their memberships, invites, and remove their auth credentials. This cannot be undone.`,
    confirmLabel: "Hard Delete Permanently",
    confirmVariant: "destructive",
  },
];
