"use client";

import {
  getAllLegalDocumentsAction,
  upsertLegalDocumentAction,
} from "@modules/legal/legal.actions";
import type { LegalDocument, LegalDocumentType } from "@modules/legal/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { toast } from "@lib/toast";

interface UseLegalDocumentsOptions {
  initialData?: LegalDocument[];
}

export function useLegalDocuments({ initialData }: UseLegalDocumentsOptions = {}) {
  const t = useTranslations("admin.legal");
  const queryClient = useQueryClient();
  const queryKey = ["legal_documents"];

  const { data: documents = [], isLoading } = useQuery({
    queryKey,
    queryFn: () => getAllLegalDocumentsAction(),
    initialData,
    staleTime: 60_000,
  });

  const upsertMutation = useMutation({
    mutationFn: ({
      type,
      locale,
      content,
    }: {
      type: LegalDocumentType;
      locale: string;
      content: string;
    }) => upsertLegalDocumentAction(type, locale, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success(t("toasts.saved"));
    },
    onError: err => {
      toast.error(err instanceof Error ? err.message : t("toasts.saveFailed"));
    },
  });

  return {
    documents,
    isLoading,
    upsertDocument: (type: LegalDocumentType, locale: string, content: string) =>
      upsertMutation.mutate({ type, locale, content }),
    loading: { upsert: upsertMutation.isPending },
    error: { upsert: upsertMutation.error?.message ?? null },
  };
}
