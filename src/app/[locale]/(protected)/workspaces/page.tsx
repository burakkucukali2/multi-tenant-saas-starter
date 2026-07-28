import { WorkspaceEmptyState } from "@components/features/workspace/workspace-empty-state";
import { WorkspaceHeader } from "@components/features/workspace/workspace-header";
import { WorkspaceList } from "@components/features/workspace/workspace-list";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { createRequestContext } from "@lib/server/context";
import { getUserWorkspacesService } from "@modules/workspace/workspace.service";

type WorkspacesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: WorkspacesPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaces" });
}

export default async function Page() {
  const { supabase, user } = await createRequestContext();
  const workspaces = await getUserWorkspacesService(supabase, user.id);

  return (
    <div className="flex min-h-screen items-start justify-center bg-muted/30 px-4 py-16">
      <div className="w-full max-w-2xl">
        <WorkspaceHeader />
        {workspaces.length === 0 ? (
          <WorkspaceEmptyState />
        ) : (
          <WorkspaceList workspaces={workspaces} />
        )}
      </div>
    </div>
  );
}
