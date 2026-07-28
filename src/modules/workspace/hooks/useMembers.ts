"use client";

import type { NonOwnerRole, Role } from "@lib/rbac/types";
import { toast } from "@lib/toast";
import { inviteMemberAction } from "@modules/workspace/invites/invites.actions";
import type { Member } from "@modules/workspace/types";
import {
  getMembersAction,
  removeMemberAction,
  updateMemberRoleAction,
} from "@modules/workspace/workspace.action";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

interface UseMembersMessages {
  memberRemoved: string;
  memberRemoveFailed: string;
  memberRoleUpdated: string;
  memberRoleUpdateFailed: string;
}

interface UseMembersOptions {
  slug: string;
  workspaceId: string;
  currentUserId: string;
  initialMembers: Member[];
  messages: UseMembersMessages;
}

interface RemoveMemberMutationContext {
  previous: Member[] | undefined;
  isSelf: boolean;
}

export function useMembers({
  slug,
  workspaceId,
  currentUserId,
  initialMembers,
  messages,
}: UseMembersOptions) {
  const queryClient = useQueryClient();
  const queryKey = ["members", workspaceId];
  const invitesQueryKey = ["invites", workspaceId];

  const { data: members = initialMembers } = useQuery({
    queryKey,
    queryFn: () => getMembersAction(slug),
    initialData: initialMembers,
    staleTime: 60_000,
  });

  const inviteMutation = useMutation({
    mutationFn: ({ email, role }: { email: string; role: Role }) =>
      inviteMemberAction(slug, email, role),
    onSuccess: result => {
      if (result?.error) return;
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: invitesQueryKey });
    },
  });

  const removeMutation = useMutation<void, Error, string, RemoveMemberMutationContext>({
    mutationFn: (membershipId: string) => removeMemberAction(slug, membershipId),
    onSuccess: async (_data, _membershipId, context) => {
      if (context?.isSelf) {
        return;
      }
      await queryClient.invalidateQueries({ queryKey });
      toast.success(messages.memberRemoved);
    },
    onMutate: async membershipId => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Member[]>(queryKey);
      const removedMember = (previous ?? []).find(m => m.id === membershipId);
      const isSelf = removedMember?.user_id === currentUserId;
      queryClient.setQueryData<Member[]>(queryKey, old =>
        (old ?? []).filter(m => m.id !== membershipId)
      );
      return { previous, isSelf };
    },
    onError: (err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
      toast.error(err instanceof Error ? err.message : messages.memberRemoveFailed, {
        id: "remove-member",
      });
    },
    onSettled: (_data, _error, _membershipId, context) => {
      if (context?.isSelf) {
        return;
      }
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ membershipId, newRole }: { membershipId: string; newRole: NonOwnerRole }) =>
      updateMemberRoleAction(slug, membershipId, newRole),
    onSuccess: () => {
      toast.success(messages.memberRoleUpdated);
    },
    onError: err => {
      toast.error(err instanceof Error ? err.message : messages.memberRoleUpdateFailed, {
        id: "update-role",
      });
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    members,
    invite: async (email: string, role: Role): Promise<string | null> => {
      const result = await inviteMutation.mutateAsync({ email, role });
      return result?.error ?? null;
    },
    remove: async (membershipId: string): Promise<void> => {
      await removeMutation.mutateAsync(membershipId);
    },
    updateRole: async (membershipId: string, newRole: NonOwnerRole): Promise<void> => {
      await updateRoleMutation.mutateAsync({ membershipId, newRole });
    },
    updatingMembershipId: updateRoleMutation.isPending
      ? updateRoleMutation.variables?.membershipId
      : undefined,
    loading: {
      invite: inviteMutation.isPending,
      remove: removeMutation.isPending,
      updateRole: updateRoleMutation.isPending,
    },
    error: {
      invite: inviteMutation.error?.message ?? null,
      remove: removeMutation.error?.message ?? null,
      updateRole: updateRoleMutation.error?.message ?? null,
    },
  };
}
