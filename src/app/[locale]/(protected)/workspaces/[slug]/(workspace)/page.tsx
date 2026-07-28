import { DashboardHeader } from "@components/features/workspace/dashboard-header";
import { EmptyState } from "@components/features/workspace/empty-state";
import { DashboardAnalyticsSkeleton } from "@components/features/workspace/dashboard-analytics-skeleton";
import { PageContainer } from "@components/ui/page-container";
import { Section } from "@components/ui/section";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import dynamic from "next/dynamic";

const WorkspaceAnalyticsDashboard = dynamic(
  () =>
    import("@components/features/workspace/workspace-analytics-dashboard").then((module) => ({
      default: module.WorkspaceAnalyticsDashboard,
    })),
  { loading: () => <DashboardAnalyticsSkeleton /> }
);

type WorkspaceDashboardPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: WorkspaceDashboardPageProps) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceDashboard", slug });
}

export default function Page() {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-background">
      <DashboardHeader />
      <WorkspaceAnalyticsDashboard />
      <PageContainer className="flex flex-col gap-8 pb-10">
        <Section>
          <EmptyState />
        </Section>
      </PageContainer>
    </div>
  );
}
