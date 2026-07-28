"use client";

import { useState } from "react";

import { RemovePlatformAdminDialog } from "@components/features/admin/platform-admins/remove-platform-admin-dialog";
import { Button } from "@components/ui/button";
import { canRemovePlatformAdmin, type PlatformCapabilities, type PlatformRole } from "@lib/rbac/platform";
import type { PlatformAdminRow } from "@modules/platform-admins/types";
import { useTranslations } from "next-intl";

interface PlatformAdminRowActionsProps {
  admin: PlatformAdminRow;
  callerRole: PlatformRole;
  capabilities: PlatformCapabilities;
  removingAdminId: string | null;
  onDisable: (adminId: string) => void;
  onEnable: (adminId: string) => void;
  onRemove: (adminId: string) => Promise<void>;
}

export function PlatformAdminRowActions({
  admin,
  callerRole,
  capabilities,
  removingAdminId,
  onDisable,
  onEnable,
  onRemove,
}: PlatformAdminRowActionsProps) {
  const t = useTranslations("admin.platformAdmins");
  const [removeOpen, setRemoveOpen] = useState(false);
  const disabled = !!admin.disabled_at;
  const isRemoving = removingAdminId === admin.id;
  const canRemove =
    capabilities.removeAdmins && canRemovePlatformAdmin(callerRole, admin.role);

  function handleRemoveConfirm() {
    return onRemove(admin.id);
  }

  return (
    <>
      <div className="flex gap-1">
        {capabilities.disableAdmins && !disabled && admin.role !== "super_admin" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDisable(admin.id)}
            disabled={isRemoving}
          >
            {t("actions.disable")}
          </Button>
        )}
        {capabilities.enableAdmins && disabled && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEnable(admin.id)}
            disabled={isRemoving}
          >
            {t("actions.enable")}
          </Button>
        )}
        {canRemove && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setRemoveOpen(true)}
            disabled={isRemoving}
          >
            {t("actions.remove")}
          </Button>
        )}
      </div>
      {canRemove && (
        <RemovePlatformAdminDialog
          admin={admin}
          open={removeOpen}
          onOpenChange={setRemoveOpen}
          isPending={isRemoving}
          onConfirm={handleRemoveConfirm}
        />
      )}
    </>
  );
}
