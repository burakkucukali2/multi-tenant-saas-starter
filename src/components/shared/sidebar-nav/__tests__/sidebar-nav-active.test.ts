import {
  isAdminSidebarNavItemActive,
  isWorkspaceSidebarNavItemActive,
  normalizeWorkspaceNavPathname,
  resolveAdminSidebarActiveHref,
  resolveWorkspaceSidebarActiveHref,
} from "../sidebar-nav-active";

const ADMIN_FIXTURE: { href: string; exact: boolean }[] = [
  { href: "/admin", exact: true },
  { href: "/admin/users", exact: false },
  { href: "/admin/workspaces", exact: false },
];

describe("resolveAdminSidebarActiveHref", () => {
  it("resolves overview on exact /admin", () => {
    expect(resolveAdminSidebarActiveHref("/admin", ADMIN_FIXTURE)).toBe("/admin");
  });

  it("prefers longest matching prefix for nested routes", () => {
    expect(resolveAdminSidebarActiveHref("/admin/users/abc", ADMIN_FIXTURE)).toBe(
      "/admin/users"
    );
  });

  it("returns null when no item matches", () => {
    expect(resolveAdminSidebarActiveHref("/workspaces", ADMIN_FIXTURE)).toBeNull();
  });
});

describe("isAdminSidebarNavItemActive", () => {
  it("marks overview only on exact /admin", () => {
    expect(isAdminSidebarNavItemActive("/admin", "/admin", ADMIN_FIXTURE)).toBe(true);
    expect(isAdminSidebarNavItemActive("/admin/users", "/admin", ADMIN_FIXTURE)).toBe(
      false
    );
  });

  it("marks users for user subpaths", () => {
    expect(isAdminSidebarNavItemActive("/admin/users/1", "/admin/users", ADMIN_FIXTURE)).toBe(
      true
    );
  });

  it("does not mark users item on bare /admin", () => {
    expect(isAdminSidebarNavItemActive("/admin", "/admin/users", ADMIN_FIXTURE)).toBe(false);
  });
});

const WORKSPACE_HREFS = [
  "/workspaces/acme",
  "/workspaces/acme/projects",
  "/workspaces/acme/settings",
];

describe("normalizeWorkspaceNavPathname", () => {
  it("replaces next-intl dynamic segment placeholder with slug", () => {
    expect(normalizeWorkspaceNavPathname("/workspaces/[slug]/settings", "org-1")).toBe(
      "/workspaces/org-1/settings"
    );
  });

  it("leaves resolved pathnames unchanged", () => {
    expect(normalizeWorkspaceNavPathname("/workspaces/org-1/settings", "org-1")).toBe(
      "/workspaces/org-1/settings"
    );
  });
});

describe("resolveWorkspaceSidebarActiveHref", () => {
  it("picks settings over dashboard on settings routes", () => {
    expect(resolveWorkspaceSidebarActiveHref("/workspaces/acme/settings", WORKSPACE_HREFS)).toBe(
      "/workspaces/acme/settings"
    );
  });

  it("picks projects on projects routes", () => {
    expect(resolveWorkspaceSidebarActiveHref("/workspaces/acme/projects", WORKSPACE_HREFS)).toBe(
      "/workspaces/acme/projects"
    );
  });

  it("picks projects for nested project paths", () => {
    expect(
      resolveWorkspaceSidebarActiveHref("/workspaces/acme/projects/abc", WORKSPACE_HREFS)
    ).toBe("/workspaces/acme/projects");
  });

  it("picks settings for nested settings paths", () => {
    expect(
      resolveWorkspaceSidebarActiveHref(
        "/workspaces/acme/settings/billing",
        WORKSPACE_HREFS
      )
    ).toBe("/workspaces/acme/settings");
  });

  it("picks dashboard on workspace root only", () => {
    expect(resolveWorkspaceSidebarActiveHref("/workspaces/acme", WORKSPACE_HREFS)).toBe(
      "/workspaces/acme"
    );
  });

  it("does not pick dashboard on billing subscription path", () => {
    expect(
      resolveWorkspaceSidebarActiveHref("/workspaces/acme/billing/subscription", WORKSPACE_HREFS)
    ).not.toBe("/workspaces/acme");
  });

  it("resolves active href when pathname uses next-intl template keys", () => {
    const normalized = normalizeWorkspaceNavPathname(
      "/workspaces/[slug]/settings",
      "acme"
    );
    const hrefs = [
      "/workspaces/acme",
      "/workspaces/acme/projects",
      "/workspaces/acme/settings",
    ];
    expect(resolveWorkspaceSidebarActiveHref(normalized, hrefs)).toBe(
      "/workspaces/acme/settings"
    );
  });
});

describe("isWorkspaceSidebarNavItemActive", () => {
  it("treats hash href as never active", () => {
    expect(isWorkspaceSidebarNavItemActive("/workspaces/acme", "#", WORKSPACE_HREFS)).toBe(
      false
    );
  });

  it("does not highlight dashboard when on settings", () => {
    expect(
      isWorkspaceSidebarNavItemActive(
        "/workspaces/acme/settings",
        "/workspaces/acme",
        WORKSPACE_HREFS
      )
    ).toBe(false);
    expect(
      isWorkspaceSidebarNavItemActive(
        "/workspaces/acme/settings",
        "/workspaces/acme/settings",
        WORKSPACE_HREFS
      )
    ).toBe(true);
  });

  it("does not highlight dashboard when on billing subscription (per-group candidates)", () => {
    const generalGroupHrefs = ["/workspaces/acme", "/workspaces/acme/projects"];
    expect(
      isWorkspaceSidebarNavItemActive(
        "/workspaces/acme/billing/subscription",
        "/workspaces/acme",
        generalGroupHrefs
      )
    ).toBe(false);
  });

  it("does not highlight dashboard when on projects", () => {
    expect(
      isWorkspaceSidebarNavItemActive(
        "/workspaces/acme/projects",
        "/workspaces/acme",
        WORKSPACE_HREFS
      )
    ).toBe(false);
    expect(
      isWorkspaceSidebarNavItemActive(
        "/workspaces/acme/projects",
        "/workspaces/acme/projects",
        WORKSPACE_HREFS
      )
    ).toBe(true);
  });

  it("does not match sibling slug prefix", () => {
    expect(
      isWorkspaceSidebarNavItemActive(
        "/workspaces/acme-extra",
        "/workspaces/acme",
        ["/workspaces/acme"]
      )
    ).toBe(false);
  });

  describe("activePrefix scenario (both point to same target, but have different active prefix regions)", () => {
    const BILLING_ACTIVE_PREFIX = "/workspaces/acme/billing";
    const SETTINGS_ACTIVE_PREFIX = "/workspaces/acme/settings";
    const CANDIDATE_HREFS = [BILLING_ACTIVE_PREFIX, SETTINGS_ACTIVE_PREFIX];

    it("highlights only Billing when on billing/subscription path", () => {
      expect(
        isWorkspaceSidebarNavItemActive(
          "/workspaces/acme/billing/subscription",
          BILLING_ACTIVE_PREFIX,
          CANDIDATE_HREFS
        )
      ).toBe(true);

      expect(
        isWorkspaceSidebarNavItemActive(
          "/workspaces/acme/billing/subscription",
          SETTINGS_ACTIVE_PREFIX,
          CANDIDATE_HREFS
        )
      ).toBe(false);
    });

    it("highlights only Settings when on settings/general path", () => {
      expect(
        isWorkspaceSidebarNavItemActive(
          "/workspaces/acme/settings/general",
          BILLING_ACTIVE_PREFIX,
          CANDIDATE_HREFS
        )
      ).toBe(false);

      expect(
        isWorkspaceSidebarNavItemActive(
          "/workspaces/acme/settings/general",
          SETTINGS_ACTIVE_PREFIX,
          CANDIDATE_HREFS
        )
      ).toBe(true);
    });
  });
});
