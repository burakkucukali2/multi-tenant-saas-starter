"use client";

import { useState } from "react";

import { toast } from "@lib/toast";
import {
  deleteWorkspaceAction,
  updateWorkspaceNameAction,
} from "@modules/workspace/workspace.action";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@/i18n/navigation";

interface UseWorkspaceMessages {
  nameUpdated: string;
  nameUpdateFailed: string;
  workspaceDeleted: string;
  deleteFailed: string;
}

interface UseWorkspaceOptions {
  slug: string;
  workspaceId: string;
  initialName: string;
  messages: UseWorkspaceMessages;
}

export function useWorkspace({ slug, workspaceId, initialName, messages }: UseWorkspaceOptions) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const isDirty = name.trim() !== initialName;
  const isValid = name.trim().length > 0;

  const updateNameMutation = useMutation({
    mutationFn: () => updateWorkspaceNameAction(slug, workspaceId, name),
    onSuccess: () => {
      toast.success(messages.nameUpdated);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : messages.nameUpdateFailed, { id: "workspace-name-save" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteWorkspaceAction(slug, workspaceId),
    onSuccess: () => {
      toast.success(messages.workspaceDeleted, { id: "workspace-delete" });
      router.push("/workspaces");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : messages.deleteFailed, { id: "workspace-delete" });
    },
  });

  function onNameChange(value: string) {
    setName(value);
    updateNameMutation.reset();
  }

  return {
    name,
    onNameChange,
    saveName: () => updateNameMutation.mutate(),
    isDirty,
    isValid,
    deleteWorkspace: () => deleteMutation.mutateAsync(),
    loading: {
      save: updateNameMutation.isPending,
      delete: deleteMutation.isPending,
    },
    error: {
      save: updateNameMutation.error?.message ?? null,
      delete: deleteMutation.error?.message ?? null,
    },
  };
}
