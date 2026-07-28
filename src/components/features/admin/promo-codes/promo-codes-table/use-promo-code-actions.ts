"use client";

import { useState } from "react";
import type { AdminPromoCode } from "@modules/admin/types";

interface UsePromoCodeActionsProps {
  onDeactivate: (id: string) => Promise<void>;
  onReactivate: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function usePromoCodeActions({
  onDeactivate,
  onReactivate,
  onDelete,
}: UsePromoCodeActionsProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function handleToggle(promo: AdminPromoCode) {
    setTogglingId(promo.id);
    try {
      if (promo.is_active) {
        await onDeactivate(promo.id);
      } else {
        await onReactivate(promo.id);
      }
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  function requestDelete(id: string) {
    setConfirmDeleteId(id);
  }

  function cancelDelete() {
    setConfirmDeleteId(null);
  }

  return {
    togglingId,
    deletingId,
    confirmDeleteId,
    handleToggle,
    handleDelete,
    requestDelete,
    cancelDelete,
  };
}
