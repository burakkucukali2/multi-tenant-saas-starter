import type { IAuthService } from "@services/interfaces/auth";
import type { IDatabaseClient } from "@services/interfaces/database";
import {
  createServerAuthService as createServerAuthServiceFromRegistry,
  createServerDatabaseClient as createServerDatabaseClientFromRegistry,
  createServerServices as createServerServicesFromRegistry,
} from "@services/provider/registry-server";

export async function createServerServices(): Promise<{
  db: IDatabaseClient;
  auth: IAuthService;
}> {
  return createServerServicesFromRegistry();
}

export async function createServerDatabaseClient(): Promise<IDatabaseClient> {
  return createServerDatabaseClientFromRegistry();
}

export async function createServerAuthService(): Promise<IAuthService> {
  return createServerAuthServiceFromRegistry();
}
