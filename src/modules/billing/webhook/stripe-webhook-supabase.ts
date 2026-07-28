import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";

export type BillingWebhookSupabase = IDatabaseClient;

export function createBillingWebhookDatabaseClient(): BillingWebhookSupabase {
  return createServiceRoleDatabaseClient();
}
