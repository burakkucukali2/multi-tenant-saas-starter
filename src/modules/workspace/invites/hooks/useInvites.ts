"use client";

import { useState } from "react";

import {
  deleteInviteAction,
  getInvitesAction,
  resendInviteAction,
  revokeInviteAction,
} from "@modules/workspace/invites/invites.actions";
import { toast } from "@lib/toast";
import { getInviteErrorMessage } from "@modules/workspace/invites/invite-errors";
import type { InviteWithInviter } from "@modules/workspace/invites/invites.types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

interface UseInvitesOptions {
  slug: string;
  workspaceId: string;
  initialInvites: InviteWithInviter[];
}

export function useInvites({ slug, workspaceId, initialInvites }: UseInvitesOptions) {
  const queryClient = useQueryClient();
  const queryKey = ["invites", workspaceId];
  const t = useTranslations("settings.inviteToasts");
  const tInviteError = useTranslations("invite.errors");

  const { data: invites = initialInvites } = useQuery({
    queryKey,
    queryFn: () => getInvitesAction(slug),
    initialData: initialInvites,
    staleTime: 60_000,
  });

  // Per-invite loading state — avoids disabling the whole list when one action is in flight.
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function revoke(inviteId: string): Promise<void> {
    setRevokingId(inviteId);

    const previousInvites = queryClient.getQueryData<InviteWithInviter[]>(queryKey);
    queryClient.setQueryData<InviteWithInviter[]>(queryKey, old =>
      (old ?? []).map(inv =>
        inv.id === inviteId
          ? { ...inv, status: "revoked" as const, computedStatus: "revoked" as const }
          : inv
      )
    );

    try {
      const result = await revokeInviteAction(slug, inviteId);
      if (result?.error) {
        if (previousInvites) queryClient.setQueryData(queryKey, previousInvites);
        toast.error(getInviteErrorMessage(tInviteError, result.error, t("cancelFailed")));
        return;
      }

      await queryClient.invalidateQueries({ queryKey });
      toast.success(t("cancelled"));
    } catch (err: unknown) {
      if (previousInvites) queryClient.setQueryData(queryKey, previousInvites);
      toast.error(getInviteErrorMessage(tInviteError, err, t("cancelFailed")));
    } finally {
      setRevokingId(null);
    }
  }

  async function deleteArchived(inviteId: string): Promise<void> {
    setDeletingId(inviteId);

    const previousInvites = queryClient.getQueryData<InviteWithInviter[]>(queryKey);
    queryClient.setQueryData<InviteWithInviter[]>(queryKey, old =>
      (old ?? []).filter(inv => inv.id !== inviteId)
    );

    try {
      const result = await deleteInviteAction(slug, inviteId);
      if (result?.error) {
        if (previousInvites) queryClient.setQueryData(queryKey, previousInvites);
        toast.error(getInviteErrorMessage(tInviteError, result.error, t("deleteFailed")));
        return;
      }

      await queryClient.invalidateQueries({ queryKey });
      toast.success(t("deleted"));
    } catch (err: unknown) {
      if (previousInvites) queryClient.setQueryData(queryKey, previousInvites);
      toast.error(getInviteErrorMessage(tInviteError, err, t("deleteFailed")));
    } finally {
      setDeletingId(null);
    }
  }

  async function resend(inviteId: string): Promise<void> {
    setResendingId(inviteId);

    try {
      const result = await resendInviteAction(slug, inviteId);
      if (result?.error) {
        toast.error(getInviteErrorMessage(tInviteError, result.error, t("resentFailed")));
        return;
      }

      await queryClient.invalidateQueries({ queryKey });
      toast.success(t("resent"));
    } catch (err: unknown) {
      toast.error(getInviteErrorMessage(tInviteError, err, t("resentFailed")));
    } finally {
      setResendingId(null);
    }
  }

  return {
    invites,
    revoke,
    resend,
    deleteArchived,
    resendingId,
    revokingId,
    deletingId,
  };
}
