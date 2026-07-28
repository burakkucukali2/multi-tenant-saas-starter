"use client";

import { LegalEditorCard } from "@components/features/admin/legal/legal-editor-card";
import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { useLegalDocuments } from "@modules/legal/hooks/useLegal";
import type { LegalDocument, LegalDocumentType } from "@modules/legal/types";
import type { ProjectLocale } from "@modules/admin/types";
import { useTranslations } from "next-intl";

const DOCUMENT_TYPES: LegalDocumentType[] = ["terms", "privacy"];

interface AdminLegalClientProps {
  initialDocuments: LegalDocument[];
  locales: ProjectLocale[];
}

function findDoc(
  documents: LegalDocument[],
  type: LegalDocumentType,
  locale: string
): LegalDocument | undefined {
  return documents.find(d => d.type === type && d.locale === locale);
}

export function AdminLegalClient({ initialDocuments, locales }: AdminLegalClientProps) {
  const t = useTranslations("admin.legal");
  const capabilities = useAdminCapabilities();
  const { documents, upsertDocument, loading } = useLegalDocuments({
    initialData: initialDocuments,
  });

  return (
    <div className="space-y-8">
      {DOCUMENT_TYPES.map(type => {
        const typeLabel =
          type === "terms"
            ? t("documentTypes.terms")
            : t("documentTypes.privacy");

        return (
          <section key={type} className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              {typeLabel}
            </h2>
            <div className="grid gap-6 lg:grid-cols-2">
              {locales.map(locale => (
                <LegalEditorCard
                  key={`${type}-${locale.code}`}
                  document={findDoc(documents, type, locale.code)}
                  type={type}
                  locale={locale.code}
                  localeLabel={locale.label}
                  onSave={upsertDocument}
                  isSaving={loading.upsert}
                  canEdit={capabilities.manageSettings}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
