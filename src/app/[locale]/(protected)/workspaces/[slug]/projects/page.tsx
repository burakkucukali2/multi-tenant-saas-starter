import { EmptyState } from "@components/features/workspace/empty-state";
import { PageContainer } from "@components/ui/page-container";
import { PageHeader } from "@components/ui/page-header";
import { Section } from "@components/ui/section";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getTranslations } from "next-intl/server";

type WorkspaceProjectsPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: WorkspaceProjectsPageProps) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceProjects", slug });
}

export default async function WorkspaceProjectsPage() {
  const t = await getTranslations("workspaceProjects");

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <PageContainer className="flex flex-col gap-8 py-6">
        <PageHeader title={t("title")} description={t("description")} />
        <Section>
          <EmptyState />
        </Section>
      </PageContainer>
    </div>
  );
}
