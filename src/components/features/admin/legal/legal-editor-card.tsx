"use client";

import { Button } from "@components/ui/button";
import { Textarea } from "@components/ui/textarea";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { LegalDocument, LegalDocumentType } from "@modules/legal/types";

interface LegalEditorCardProps {
  document: LegalDocument | undefined;
  type: LegalDocumentType;
  locale: string;
  localeLabel: string;
  onSave: (type: LegalDocumentType, locale: string, content: string) => void;
  isSaving: boolean;
  canEdit?: boolean;
}

export function LegalEditorCard({
  document,
  type,
  locale,
  localeLabel,
  onSave,
  isSaving,
  canEdit = true,
}: LegalEditorCardProps) {
  const t = useTranslations("admin.legal");
  const [content, setContent] = useState(document?.content ?? "");

  const typeLabel = type === "terms" ? t("documentTypes.terms") : t("documentTypes.privacy");

  const isDirty = content !== (document?.content ?? "");

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {typeLabel} — {localeLabel}
          </h3>
          {document?.updated_at && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("lastUpdated", { date: new Date(document.updated_at).toLocaleDateString() })}
            </p>
          )}
        </div>
        {canEdit && (
          <Button
            size="sm"
            disabled={!isDirty || isSaving || !content.trim()}
            onClick={() => onSave(type, locale, content)}
          >
            {isSaving ? t("saving") : t("save")}
          </Button>
        )}
      </div>
      <Textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        rows={12}
        className="font-mono text-xs"
        placeholder={t("contentPlaceholder")}
        readOnly={!canEdit}
      />
    </div>
  );
}
