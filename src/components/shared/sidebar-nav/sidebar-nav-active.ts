export type AdminSidebarNavMatchItem = {
  href: string;
  exact: boolean;
};

function adminItemMatches(pathname: string, href: string, exact: boolean): boolean {
  if (exact) {
    return pathname === href;
  }
  return pathname.startsWith(href) && pathname !== "/admin";
}

export function resolveAdminSidebarActiveHref(
  pathname: string,
  items: readonly AdminSidebarNavMatchItem[]
): string | null {
  let best: string | null = null;
  let bestLen = -1;
  for (const { href, exact } of items) {
    if (!adminItemMatches(pathname, href, exact)) {
      continue;
    }
    if (href.length > bestLen) {
      best = href;
      bestLen = href.length;
    }
  }
  return best;
}

export function isAdminSidebarNavItemActive(
  pathname: string,
  href: string,
  items: readonly AdminSidebarNavMatchItem[]
): boolean {
  return resolveAdminSidebarActiveHref(pathname, items) === href;
}

export function normalizeWorkspaceNavPathname(pathname: string, workspaceSlug: string): string {
  if (!pathname.includes("[slug]")) {
    return pathname;
  }
  return pathname.replaceAll("[slug]", workspaceSlug);
}

const WORKSPACE_ROOT_HREF = /^\/workspaces\/[^/]+$/;

export function resolveWorkspaceSidebarActiveHref(
  pathname: string,
  candidateHrefs: readonly string[]
): string | null {
  const paths = candidateHrefs.filter(h => h !== "#");
  let best: string | null = null;
  let bestLen = -1;
  for (const href of paths) {
    const matches =
      pathname === href ||
      (!WORKSPACE_ROOT_HREF.test(href) && pathname.startsWith(`${href}/`));
    if (!matches) {
      continue;
    }
    if (href.length > bestLen) {
      best = href;
      bestLen = href.length;
    }
  }
  return best;
}

export function isWorkspaceSidebarNavItemActive(
  pathname: string,
  itemHref: string,
  candidateHrefs: readonly string[]
): boolean {
  if (itemHref === "#") {
    return false;
  }
  return resolveWorkspaceSidebarActiveHref(pathname, candidateHrefs) === itemHref;
}
