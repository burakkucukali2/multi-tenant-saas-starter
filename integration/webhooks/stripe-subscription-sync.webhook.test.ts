import { createServiceRoleClient } from "../setup/db-client";
import { hasIntegrationEnv } from "../setup/env";

const describeIntegration = hasIntegrationEnv() ? describe : describe.skip;

function isUniqueViolation(error: { code?: string } | null): boolean {
  return error?.code === "23505";
}

async function tryAcquireStripeEvent(eventId: string): Promise<boolean> {
  const supabase = createServiceRoleClient();
  const { error } = await supabase.from("stripe_events").insert({ id: eventId });

  if (!error) return true;
  if (isUniqueViolation(error)) return false;
  throw error;
}

async function releaseStripeEvent(eventId: string): Promise<void> {
  const supabase = createServiceRoleClient();
  const { error } = await supabase.from("stripe_events").delete().eq("id", eventId);
  if (error) throw error;
}

describeIntegration("stripe webhook idempotency", () => {
  const eventId = `evt_integration_${Date.now()}`;

  afterAll(async () => {
    await releaseStripeEvent(eventId);
  });

  it("duplicate event id — acquire returns false on second insert", async () => {
    const first = await tryAcquireStripeEvent(eventId);
    const second = await tryAcquireStripeEvent(eventId);

    expect(first).toBe(true);
    expect(second).toBe(false);
  });
});
