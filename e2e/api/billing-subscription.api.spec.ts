import { expect, test } from "../fixtures";
import { apiFetch } from "../support/api";
import { resolveWorkspaceIds } from "../support/admin-client";

test.describe("billing subscription API @api @billing", () => {
  test("authenticated owner — own workspace 200, foreign 403", { tag: ["@api", "@billing", "@security"] }, async ({
    ownerAPage,
    adminClient,
  }) => {
    const { wsAId, wsBId } = await resolveWorkspaceIds(adminClient);

    const result = await apiFetch<{ error?: string; subscription?: unknown }>(
      ownerAPage,
      `/api/billing/subscription?workspaceId=${wsAId}`
    );
    const foreign = await apiFetch<{ error?: string }>(
      ownerAPage,
      `/api/billing/subscription?workspaceId=${wsBId}`
    );

    expect(result.status).toBe(200);
    expect(foreign.status).toBe(403);
    expect(foreign.body.error).toBe("Forbidden");
  });

  test("anonymous — returns 401", { tag: ["@api", "@billing", "@security"] }, async ({
    request,
    adminClient,
  }) => {
    const { wsAId } = await resolveWorkspaceIds(adminClient);
    const response = await request.get(`/api/billing/subscription?workspaceId=${wsAId}`);

    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.error).toBe("Unauthorized");
  });
});
