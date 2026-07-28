"use client";

import { useCallback, useState } from "react";

import type { PlatformRole } from "@lib/rbac/platform";
import {
  extractPlatformAdminErrorRaw,
  normalizePlatformAdminErrorCode,
} from "@modules/platform-admins/platform-admin-errors";
import {
  deletePlatformAdminInviteAction,
  deleteExpiredPlatformAdminInvitesAction,
  disablePlatformAdminAction,
  enablePlatformAdminAction,
  invitePlatformAdminAction,
  removePlatformAdminAction,
  resendPlatformAdminInviteAction,
  revokePlatformAdminInviteAction,
  updatePlatformAdminRoleAction,
} from "@modules/platform-admins/platform-admins.actions";
import { useRouter } from "@/i18n/navigation";

interface UsePlatformAdminMutationsOptions {
  syncList?: () => void | Promise<void>;
}

export function usePlatformAdminMutations(options?: UsePlatformAdminMutationsOptions) {
  const router = useRouter();
  const syncList = options?.syncList;
  const [loading, setLoading] = useState(false);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [removingAdminId, setRemovingAdminId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (syncList) {
      await syncList();
      return;
    }
    router.refresh();
  }, [router, syncList]);

  const inviteAdmin = useCallback(async (email: string, role: PlatformRole) => {
    setLoading(true);
    setError(null);
    try {
      await invitePlatformAdminAction(email, role);
      await refresh();
      return null;
    } catch (err: unknown) {
      const raw = extractPlatformAdminErrorRaw(err);
      const code = normalizePlatformAdminErrorCode(raw);
      const msg = code ?? (raw.trim() || "UNKNOWN");
      setError(msg);
      return msg;
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const resendInvite = useCallback(async (inviteId: string, email: string) => {
    setResendingId(inviteId);
    setError(null);
    try {
      await resendPlatformAdminInviteAction(inviteId, email);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setResendingId(null);
    }
  }, [refresh]);

  const revokeInvite = useCallback(async (inviteId: string) => {
    setRevokingId(inviteId);
    setError(null);
    try {
      await revokePlatformAdminInviteAction(inviteId);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setRevokingId(null);
    }
  }, [refresh]);

  const deleteInvite = useCallback(async (inviteId: string) => {
    setDeletingId(inviteId);
    setError(null);
    try {
      await deletePlatformAdminInviteAction(inviteId);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      throw err;
    } finally {
      setDeletingId(null);
    }
  }, [refresh]);

  const deleteExpiredInvites = useCallback(async (): Promise<number> => {
    setLoading(true);
    setError(null);
    try {
      const count = await deleteExpiredPlatformAdminInvitesAction();
      await refresh();
      return count;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      return 0;
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const updateRole = useCallback(async (adminId: string, role: PlatformRole) => {
    setLoading(true);
    setError(null);
    try {
      await updatePlatformAdminRoleAction(adminId, role);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "UNKNOWN");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const disableAdmin = useCallback(async (adminId: string) => {
    setLoading(true);
    setError(null);
    try {
      await disablePlatformAdminAction(adminId);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "UNKNOWN");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const enableAdmin = useCallback(async (adminId: string) => {
    setLoading(true);
    setError(null);
    try {
      await enablePlatformAdminAction(adminId);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "UNKNOWN");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const removeAdmin = useCallback(async (adminId: string) => {
    if (removingAdminId) return;
    setRemovingAdminId(adminId);
    setError(null);
    try {
      await removePlatformAdminAction(adminId);
      await refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      throw err;
    } finally {
      setRemovingAdminId(null);
    }
  }, [refresh, removingAdminId]);

  return {
    loading,
    error,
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
  };
}
