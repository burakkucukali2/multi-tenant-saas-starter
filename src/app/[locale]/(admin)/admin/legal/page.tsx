import { Suspense } from "react";

import { AdminPanelTitleGroup } from "@components/features/admin";
import { AdminLegalClient } from "@components/features/admin/legal/admin-legal-client";
import { AdminLegalSkeleton } from "@components/features/admin/legal/admin-legal-skeleton";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { createAdminContext } from "@lib/server/admin-context";
import { getProjectLocalesService } from "@modules/admin/admin.service";
import { getAllLegalDocumentsService } from "@modules/legal/legal.service";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminLegal" });
}

async function LegalContent() {
  const { supabase } = await createAdminContext();
  const [documents, locales] = await Promise.all([
    getAllLegalDocumentsService(supabase),
    getProjectLocalesService(supabase),
  ]);

  return <AdminLegalClient initialDocuments={documents} locales={locales} />;
}

export default async function AdminLegalPage() {
  const t = await getTranslations("admin.legal");

  return (
    <PageContainer>
      <AdminPanelTitleGroup title={t("title")} subtitle={t("description")} />
      <Suspense fallback={<AdminLegalSkeleton />}>
        <LegalContent />
      </Suspense>
    </PageContainer>
  );
}
