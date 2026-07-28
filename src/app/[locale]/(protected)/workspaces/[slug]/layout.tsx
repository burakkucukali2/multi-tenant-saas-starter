import { WorkspaceShell } from "@components/layout/workspace/workspace-shell";
import { createRequestContext } from "@lib/server/context";
import { AppError } from "@lib/server/errors";
import { getActiveSubscriptionService } from "@modules/billing/billing.service";
import { getUserWorkspacesService } from "@modules/workspace/workspace.service";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { redirect } from "next/navigation";

export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let supabase;
  let user;
  let membership;

  try {
    const ctx = await createRequestContext(slug);
    supabase = ctx.supabase;
    user = ctx.user;
    membership = ctx.membership;
  } catch (err) {
    if (isRedirectError(err)) throw err;

    if (err instanceof AppError && err.status === 403) {
      redirect("/workspaces");
    }

    throw err;
  }

  const workspaces = await getUserWorkspacesService(supabase, user.id);

  if (!workspaces.length) {
    redirect("/onboarding");
  }

  const currentWorkspace = membership.workspace;
  const activeSubscription = await getActiveSubscriptionService(supabase, currentWorkspace.id);
  const canManageBilling = membership.capabilities.manageBilling;

  return (
    <WorkspaceShell
      workspaces={workspaces}
      currentSlug={slug}
      workspaceId={currentWorkspace.id}
      initialSubscription={activeSubscription}
      canManageBilling={canManageBilling}
    >
      {children}
    </WorkspaceShell>
  );
}
