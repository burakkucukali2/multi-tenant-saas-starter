import { EmptyState } from "@components/shared/empty-state";
import type { NonOwnerRole, Role } from "@lib/rbac/types";
import type { Member } from "@modules/workspace/types";
import { UsersIcon } from "lucide-react";

import { InviteMemberDialog } from "./invite-member-dialog";
import { MemberRow } from "./member-row";

interface MembersListProps {
  members: Member[];
  currentUserId: string;
  currentUserRole: Role;
  canInvite: boolean;
  isInvitePending: boolean;
  isRemovePending: boolean;
  updatingMembershipId?: string;
  onInvite: (email: string, role: Role) => Promise<string | null>;
  onRemove: (membershipId: string) => Promise<void>;
  onUpdateRole: (membershipId: string, newRole: NonOwnerRole) => Promise<void>;
}

export function MembersList({
  members,
  currentUserId,
  currentUserRole,
  canInvite,
  isInvitePending,
  isRemovePending,
  updatingMembershipId,
  onInvite,
  onRemove,
  onUpdateRole,
}: MembersListProps) {
  if (members.length === 0) {
    return (
      <EmptyState
        icon={UsersIcon}
        title="No members yet."
        action={
          canInvite ? (
            <InviteMemberDialog
              loading={isInvitePending}
              onInvite={onInvite}
            />
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="divide-y divide-border">
      {members.map(member => (
        <MemberRow
          key={member.id}
          member={member}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          isRemovePending={isRemovePending}
          isRoleUpdatePending={updatingMembershipId === member.id}
          onRemove={onRemove}
          onUpdateRole={onUpdateRole}
        />
      ))}
    </div>
  );
}
