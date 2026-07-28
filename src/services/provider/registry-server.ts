import { getServiceProvider } from "@services/provider/config";
import type { ServiceProviderId } from "@services/provider/types";
import * as supabaseServerFactories from "@services/supabase/factory-server";

const IMPLEMENTED_PROVIDERS: readonly ServiceProviderId[] = ["supabase"];

type ServerFactoryModule = typeof supabaseServerFactories;

function getServerFactories(): ServerFactoryModule {
  const provider = getServiceProvider();
  if (!IMPLEMENTED_PROVIDERS.includes(provider)) {
    throw new Error(
      `SERVICE_PROVIDER "${provider}" is not implemented yet. Implemented providers: ${IMPLEMENTED_PROVIDERS.join(", ")}`
    );
  }
  switch (provider) {
    case "supabase":
      return supabaseServerFactories;
    default:
      throw new Error(`Unsupported SERVICE_PROVIDER: ${provider}`);
  }
}

export const createServerServices = () => getServerFactories().createServerServices();
export const createServerDatabaseClient = () =>
  getServerFactories().createServerDatabaseClient();
export const createServerAuthService = () => getServerFactories().createServerAuthService();
export const createServiceRoleDatabaseClient = () =>
  getServerFactories().createServiceRoleDatabaseClient();
export const createServiceRoleAuthAdminService = () =>
  getServerFactories().createServiceRoleAuthAdminService();
export const createServiceRoleStorageService = () =>
  getServerFactories().createServiceRoleStorageService();
export const createRouteHandlerServices = (
  ...args: Parameters<typeof supabaseServerFactories.createRouteHandlerServices>
) => getServerFactories().createRouteHandlerServices(...args);
export const createEphemeralAuthService = () =>
  getServerFactories().createEphemeralAuthService();
export const createMiddlewareServices = (
  ...args: Parameters<typeof supabaseServerFactories.createMiddlewareServices>
) => getServerFactories().createMiddlewareServices(...args);
export const copyResponseCookies = (
  ...args: Parameters<typeof supabaseServerFactories.copyResponseCookies>
) => getServerFactories().copyResponseCookies(...args);
