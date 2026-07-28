export const VALIDATION_PASSWORD = "ValidationE2E!2026";

export const VALIDATION_PERSONAS = {
  ownerA: {
    email: "validation-owner-a@e2e.local",
    fullName: "Validation Owner A",
    workspace: { name: "Validation Workspace A", slug: "validation-ws-a" },
    role: "owner" as const,
    foreignWorkspaceSlug: "validation-ws-b",
  },
  ownerB: {
    email: "validation-owner-b@e2e.local",
    fullName: "Validation Owner B",
    workspace: { name: "Validation Workspace B", slug: "validation-ws-b" },
    role: "owner" as const,
    foreignWorkspaceSlug: "validation-ws-a",
  },
  memberA: {
    email: "validation-member-a@e2e.local",
    fullName: "Validation Member A",
    workspaceSlug: "validation-ws-a",
    role: "member" as const,
  },
  adminA: {
    email: "validation-admin-a@e2e.local",
    fullName: "Validation Admin A",
    platformRole: "platform_admin" as const,
  },
  superAdmin: {
    email: "validation-super-admin@e2e.local",
    fullName: "Validation Super Admin",
  },
  adminViewer: {
    email: "validation-admin-viewer@e2e.local",
    fullName: "Validation Admin Viewer",
    platformRole: "platform_viewer" as const,
  },
  inviteTarget: {
    email: "validation-invite-target@e2e.local",
    fullName: "Validation Invite Target",
  },
} as const;

export const VALIDATION_WORKSPACE_SLUGS = {
  wsA: VALIDATION_PERSONAS.ownerA.workspace.slug,
  wsB: VALIDATION_PERSONAS.ownerB.workspace.slug,
} as const;
