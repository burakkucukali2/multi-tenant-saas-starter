"use client";

import { useTranslations } from "next-intl";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@components/ui/card";
import type { SettingsData } from "@modules/settings/types";
import { useMembers } from "@modules/workspace/hooks/useMembers";
import { useInvites } from "@modules/workspace/invites/hooks/useInvites";
import { hasWorkspaceAccess } from "@modules/workspace/workspace-access";

import { InviteList } from "./invite-list";
import { InviteMemberDialog } from "./invite-member-dialog";
import { MembersList } from "./members-list";
import { SettingsTabTitleGroup } from "../shared/settings-tab-title-group";

export function SettingsMembersTab({
  workspace,
  currentUserId,
  currentUserRole,
  capabilities,
  members: initialMembers,
  invites: initialInvites,
}: SettingsData) {
  const t = useTranslations("settings.members");
  const mt = useTranslations("settings.memberToasts");
  const {
    members,
    invite,
    remove,
    updateRole,
    updatingMembershipId,
    loading: memberLoading,
  } = useMembers({
    slug: workspace.slug,
    workspaceId: workspace.id,
    currentUserId,
    initialMembers,
    messages: {
      memberRemoved: mt("removed"),
      memberRemoveFailed: mt("removeFailed"),
      memberRoleUpdated: mt("roleUpdated"),
      memberRoleUpdateFailed: mt("roleUpdateFailed"),
    },
  });

  const { invites, revoke, resend, deleteArchived, resendingId, revokingId, deletingId } =
    useInvites({ slug: workspace.slug, workspaceId: workspace.id, initialInvites });

  const canInvite = capabilities.inviteMembers;
  const canDeleteArchived = capabilities.deleteArchived;
  const canViewInvitations = hasWorkspaceAccess(currentUserRole, ["admin", "owner"]);
  const pendingCount = invites.filter(i => i.computedStatus === "pending").length;

  const membersCountText =
    members.length === 1
      ? t("membersCount", { count: members.length })
      : t("membersCountPlural", { count: members.length });

  const pendingText =
    pendingCount === 0
      ? t("noPendingInvitations")
      : pendingCount === 1
        ? t("pendingInvitation", { count: pendingCount })
        : t("pendingInvitations", { count: pendingCount });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SettingsTabTitleGroup title={t("title")} subtitle={t("description")} />
        {canInvite && (
          <InviteMemberDialog
            loading={memberLoading.invite}
            onInvite={invite}
          />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("teamMembers")}</CardTitle>
          <CardDescription>{membersCountText}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <MembersList
            members={members}
            currentUserId={currentUserId}
            currentUserRole={currentUserRole}
            canInvite={canInvite}
            isInvitePending={memberLoading.invite}
            isRemovePending={memberLoading.remove}
            updatingMembershipId={updatingMembershipId}
            onInvite={invite}
            onRemove={remove}
            onUpdateRole={updateRole}
          />
        </CardContent>
      </Card>

      {canViewInvitations && (
        <Card>
          <CardHeader>
            <CardTitle>{t("invitations")}</CardTitle>
            <CardDescription>{pendingText}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <InviteList
              invites={invites}
              canManage={canInvite}
              canDeleteArchived={canDeleteArchived}
              resendingId={resendingId}
              revokingId={revokingId}
              deletingId={deletingId}
              onResend={resend}
              onRevoke={revoke}
              onDelete={deleteArchived}
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
