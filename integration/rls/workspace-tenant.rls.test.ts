import { VALIDATION_PERSONAS, VALIDATION_WORKSPACE_SLUGS } from "../../scripts/validation-personas.constants";
import { createAuthenticatedClient } from "../setup/db-client";
import { hasIntegrationEnv } from "../setup/env";

const describeIntegration = hasIntegrationEnv() ? describe : describe.skip;

describeIntegration("workspace tenant RLS", () => {
  it("owner A — cannot read foreign workspace by slug", async () => {
    const client = await createAuthenticatedClient(VALIDATION_PERSONAS.ownerA.email);

    const { data, error } = await client
      .from("workspaces")
      .select("id, slug, name")
      .eq("slug", VALIDATION_WORKSPACE_SLUGS.wsB);

    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});
