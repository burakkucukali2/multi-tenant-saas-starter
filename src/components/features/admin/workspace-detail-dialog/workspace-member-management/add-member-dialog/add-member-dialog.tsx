"use client";

import { useState } from "react";

import { AddMemberForm } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/add-member-dialog/add-member-form";
import { ADD_MEMBER_INITIAL_STATE } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/add-member-dialog/config";
import type { AddMemberFormState } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/add-member-dialog/types";
import { CommonDialog } from "@components/shared/common-dialog";
import { NonOwnerRole } from "@lib/rbac/types";
import { buildAddMemberSchema } from "@modules/admin/schema/add-member.schema";
import { useTranslations } from "next-intl";

interface AddMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (userId: string, role: NonOwnerRole, reason?: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export function AddMemberDialog({
  open,
  onOpenChange,
  onAdd,
  loading,
  error,
}: AddMemberDialogProps) {
  const t = useTranslations("admin.workspaceDetailDialog");
  const tValidation = useTranslations("common.validation");
  const [form, setForm] = useState<AddMemberFormState>(ADD_MEMBER_INITIAL_STATE);
  const addMemberSchema = buildAddMemberSchema({ uuidInvalid: tValidation("uuidInvalid") });

  function handleOpenChange(val: boolean) {
    if (loading) return;
    onOpenChange(val);
    if (!val) setForm(ADD_MEMBER_INITIAL_STATE);
  }

  function handleFieldChange<K extends keyof AddMemberFormState>(
    key: K,
    value: AddMemberFormState[K]
  ) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = addMemberSchema.safeParse(form);
    if (!result.success) return;
    await onAdd(result.data.userId, result.data.role as NonOwnerRole, result.data.reason || undefined);
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={t("addMember.dialogTitle")}
      size="sm"
      showCancelButton={false}
    >
      <AddMemberForm
        form={form}
        loading={loading}
        error={error}
        onFieldChange={handleFieldChange}
        onSubmit={handleSubmit}
        onCancel={() => handleOpenChange(false)}
      />
    </CommonDialog>
  );
}
