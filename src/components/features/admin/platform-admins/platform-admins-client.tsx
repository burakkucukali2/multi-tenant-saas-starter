"use client";

import { InvitePlatformAdminDialog } from "@components/features/admin/platform-admins/invite-platform-admin-dialog";
import { PlatformAdminInviteList } from "@components/features/admin/platform-admins/platform-admin-invite-list";
import { PlatformAdminsTable } from "@components/features/admin/platform-admins/platform-admins-table";
import { Button } from "@components/ui/button";
import { toast } from "@lib/toast";
import type { PlatformCapabilities, PlatformRole } from "@lib/rbac/platform";
import { getPlatformAdminErrorMessage } from "@modules/platform-admins/platform-admin-errors";
import { usePlatformAdminMutations } from "@modules/platform-admins/hooks/usePlatformAdminMutations";
import { usePlatformAdminsListSync } from "@modules/platform-admins/hooks/usePlatformAdminsListSync";
import type {
  PlatformAdminInviteWithComputed,
  PlatformAdminRow,
} from "@modules/platform-admins/types";
import { useTranslations } from "next-intl";

interface PlatformAdminsClientProps {
  admins: PlatformAdminRow[];
  invites: PlatformAdminInviteWithComputed[];
  callerRole: PlatformRole;
  capabilities: PlatformCapabilities;
}

export function PlatformAdminsClient({
  admins: initialAdmins,
  invites,
  callerRole,
  capabilities,
}: PlatformAdminsClientProps) {
  const t = useTranslations("admin.platformAdmins");
  const tErrors = useTranslations("admin.platformAdmins.errors");
  const { items: admins, syncList } = usePlatformAdminsListSync(initialAdmins);
  const {
    loading,
    resendingId,
    revokingId,
    deletingId,
    removingAdminId,
    inviteAdmin,
    resendInvite,
    revokeInvite,
    deleteInvite,
    deleteExpiredInvites,
    updateRole,
    disableAdmin,
    enableAdmin,
    removeAdmin,
  } = usePlatformAdminMutations({ syncList });

  const expiredCount = invites.filter(i => i.computedStatus === "expired").length;

  async function handleUpdateRole(adminId: string, role: Parameters<typeof updateRole>[1]) {
    try {
      await updateRole(adminId, role);
      toast.success(t("toasts.roleUpdated"));
    } catch (err: unknown) {
      toast.error(getPlatformAdminErrorMessage(tErrors, err, t("toasts.roleUpdateFailed")), {
        id: "platform-admin-role",
      });
    }
  }

  async function handleDisable(adminId: string) {
    try {
      await disableAdmin(adminId);
      toast.success(t("toasts.disabled"));
    } catch (err: unknown) {
      toast.error(getPlatformAdminErrorMessage(tErrors, err, t("toasts.disableFailed")), {
        id: "platform-admin-disable",
      });
    }
  }

  async function handleEnable(adminId: string) {
    try {
      await enableAdmin(adminId);
      toast.success(t("toasts.enabled"));
    } catch (err: unknown) {
      toast.error(getPlatformAdminErrorMessage(tErrors, err, t("toasts.enableFailed")), {
        id: "platform-admin-enable",
      });
    }
  }

  async function handleRemove(adminId: string) {
    try {
      await removeAdmin(adminId);
      toast.success(t("toasts.removed"));
    } catch (err: unknown) {
      toast.error(
        getPlatformAdminErrorMessage(tErrors, err, t("toasts.removeFailed")),
        { id: "platform-admin-remove" }
      );
      throw err;
    }
  }

  async function handleResend(id: string, email: string) {
    await resendInvite(id, email);
    toast.success(t("pending.resendSuccess"));
  }

  async function handleRevoke(id: string) {
    await revokeInvite(id);
    toast.success(t("pending.revokeSuccess"));
  }

  async function handleDelete(id: string) {
    try {
      await deleteInvite(id);
      toast.success(t("pending.deleteSuccess"));
    } catch (err: unknown) {
      toast.error(getPlatformAdminErrorMessage(tErrors, err, t("pending.deleteFailed")), {
        id: "platform-admin-invite-delete",
      });
    }
  }

  async function handleDeleteExpired() {
    const deleted = await deleteExpiredInvites();
    toast.success(t("pending.deleteExpiredSuccess", { count: deleted }));
  }

  return (
    <div className="flex flex-col">
      {capabilities.inviteAdmins && (
        <div className="flex justify-end border-b border-border px-4 py-3">
          <InvitePlatformAdminDialog loading={loading} onInvite={inviteAdmin} />
        </div>
      )}
      <section className="border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <h3 className="text-sm font-medium">{t("sections.admins")}</h3>
        </div>
        <PlatformAdminsTable
          admins={admins}
          callerRole={callerRole}
          capabilities={capabilities}
          removingAdminId={removingAdminId}
          onUpdateRole={handleUpdateRole}
          onDisable={handleDisable}
          onEnable={handleEnable}
          onRemove={handleRemove}
        />
      </section>
      <section>
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="text-sm font-medium">{t("sections.pendingInvites")}</h3>
          {capabilities.inviteAdmins && expiredCount > 0 && (
            <Button variant="ghost" size="sm" disabled={loading} onClick={handleDeleteExpired}>
              {t("pending.deleteExpired")}
            </Button>
          )}
        </div>
        <PlatformAdminInviteList
          invites={invites}
          canManage={capabilities.inviteAdmins}
          canDeleteArchived={capabilities.deleteArchived}
          resendingId={resendingId}
          revokingId={revokingId}
          deletingId={deletingId}
          onResend={handleResend}
          onRevoke={handleRevoke}
          onDelete={handleDelete}
        />
      </section>
    </div>
  );
}
