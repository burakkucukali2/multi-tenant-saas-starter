"use client";

import { AdminConfirmDialog } from "@components/features/admin/admin-confirm-dialog";
import type {
  ActionConfig,
  ActionKey,
} from "@components/features/admin/user-detail-dialog/config";
import { Button } from "@components/ui/button";
import type { AdminUserDetail } from "@modules/admin/types";
import { useLocale, useTranslations } from "next-intl";

interface UserActionsViewProps {
  profile: AdminUserDetail["profile"];
  visibleActions: ActionConfig[];
  activeAction: ActionKey | null;
  loadingKey: ActionKey | null;
  onOpen: (key: ActionKey) => void;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void>;
}

export function UserActionsView({
  profile,
  visibleActions,
  activeAction,
  loadingKey,
  onOpen,
  onClose,
  onConfirm,
}: UserActionsViewProps) {
  const t = useTranslations("admin.userDetailDialog");
  const locale = useLocale();
  const activeConfig = visibleActions.find(a => a.key === activeAction) ?? null;

  function getActionLabel(action: ActionConfig) {
    const actionT = t.raw(`actions.${action.key}`) as Record<string, string>;
    return loadingKey === action.key ? actionT.loading : actionT.label;
  }

  function getDialogProps(config: ActionConfig) {
    const actionT = t.raw(`actions.${config.key}`) as Record<string, string>;
    return {
      title: actionT.confirmTitle,
      description: actionT.confirmDescription.replace("{email}", profile.email),
      confirmLabel: actionT.confirmLabel,
      reasonPlaceholder: actionT.reasonPlaceholder,
    };
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {t("adminActionsTitle")}
      </p>

      <div className="flex flex-wrap gap-2">
        {visibleActions.map(action => (
          <Button
            key={action.key}
            variant={
              action.confirmVariant === "destructive" && !action.buttonClassName
                ? "destructive"
                : "outline"
            }
            size="sm"
            onClick={() => onOpen(action.key)}
            disabled={loadingKey === action.key}
            className={action.buttonClassName}
          >
            {getActionLabel(action)}
          </Button>
        ))}
      </div>

      {profile.is_banned && profile.ban_reason && (
        <p className="text-xs text-muted-foreground">{t("banReason", { reason: profile.ban_reason })}</p>
      )}

      {profile.deleted_at && (
        <p className="text-xs text-amber-600">
          {t("softDeletedOn", { date: new Date(profile.deleted_at).toLocaleDateString(locale) })}
        </p>
      )}

      {activeConfig && (
        <AdminConfirmDialog
          open={!!activeAction}
          onOpenChange={open => { if (!open) onClose(); }}
          {...getDialogProps(activeConfig)}
          confirmVariant={activeConfig.confirmVariant}
          requireReason={activeConfig.requireReason}
          onConfirm={onConfirm}
        />
      )}
    </div>
  );
}
