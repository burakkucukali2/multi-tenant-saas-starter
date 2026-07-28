import { wrapDatabaseClient } from "@services/supabase/adapters/database-adapter";
import { createServiceRoleSupabaseClient } from "@services/supabase/service-role";
import type { IDatabaseClient } from "@services/interfaces/database";

export function createServiceRoleDatabaseClient(): IDatabaseClient {
  return wrapDatabaseClient(createServiceRoleSupabaseClient() as never);
}
