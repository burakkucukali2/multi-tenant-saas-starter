"use client";

import { useState } from "react";

import {
  type ActionKey,
  USER_ACTION_CAPABILITY,
  USER_ACTION_CONFIGS,
} from "@components/features/admin/user-detail-dialog/config";
import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { useAdminUserActions } from "@modules/admin/hooks/useAdmin";
import type { AdminUserDetail } from "@modules/admin/types";
import { useTranslations } from "next-intl";

import { UserActionsView } from "./user-actions-view";

interface UserActionsProps {
  profile: AdminUserDetail["profile"];
  isPlatformAdmin?: boolean;
  syncList?: () => void | Promise<void>;
  onActionComplete: () => void;
}

export function UserActions({
  profile,
  isPlatformAdmin = false,
  syncList,
  onActionComplete,
}: UserActionsProps) {
  const t = useTranslations("admin.userDetailDialog");
  const capabilities = useAdminCapabilities();
  const actions = useAdminUserActions(profile.id, { syncList });
  const [activeAction, setActiveAction] = useState<ActionKey | null>(null);

  if (isPlatformAdmin) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("adminActionsTitle")}
        </p>
        <p className="text-xs text-muted-foreground">
          {t("platformAdminNote")}
        </p>
      </div>
    );
  }

  const visibleActions = USER_ACTION_CONFIGS.filter(
    a => capabilities[USER_ACTION_CAPABILITY[a.key]] && a.visible(profile)
  );

  if (visibleActions.length === 0) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("adminActionsTitle")}
        </p>
        <p className="text-xs text-muted-foreground">{t("readOnlyNote")}</p>
      </div>
    );
  }

  // Single generic executor — looks up the right action fn from the hook by key
  async function handleConfirm(reason?: string) {
    if (!activeAction) return;
    await actions[activeAction](reason as string);
    setActiveAction(null);
    onActionComplete();
  }

  // Flatten loading / error state into scalars for the view
  const loadingKey =
    (Object.keys(actions.loading) as ActionKey[]).find(k => actions.loading[k]) ?? null;

  return (
    <UserActionsView
      profile={profile}
      visibleActions={visibleActions}
      activeAction={activeAction}
      loadingKey={loadingKey}
      onOpen={setActiveAction}
      onClose={() => setActiveAction(null)}
      onConfirm={handleConfirm}
    />
  );
}
