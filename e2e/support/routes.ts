import type { Page } from "@playwright/test";

export function workspacePath(slug: string, segment?: string): string {
  const base = `/workspaces/${slug}`;
  return segment ? `${base}/${segment.replace(/^\//, "")}` : base;
}

export function workspaceBillingPath(slug: string): string {
  return workspacePath(slug, "settings/billing");
}

export function workspaceMembersPath(slug: string): string {
  return workspacePath(slug, "members");
}

export function workspaceSubscriptionPath(slug: string): string {
  return workspacePath(slug, "billing/subscription");
}

export function inviteAcceptPath(token: string): string {
  return `/invite/accept?token=${encodeURIComponent(token)}`;
}

export async function gotoWorkspace(
  page: Page,
  slug: string,
  segment?: string
): Promise<void> {
  await page.goto(workspacePath(slug, segment));
}
