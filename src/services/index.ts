import {
  copyResponseCookies,
  createEphemeralAuthService,
  createMiddlewareServices,
  createRouteHandlerServices,
  createServiceRoleAuthAdminService,
  createServiceRoleDatabaseClient,
  createServiceRoleStorageService,
} from "@services/provider/registry-server";

export { browserAuthService, browserStorageService } from "@services/browser";
export { getServiceProvider } from "@services/provider/config";
export type { ServiceProviderId } from "@services/provider/types";
export { SERVICE_PROVIDER_IDS } from "@services/provider/types";

export {
  createServiceRoleDatabaseClient,
  createServiceRoleAuthAdminService,
  createServiceRoleStorageService,
  createRouteHandlerServices,
  createEphemeralAuthService,
  createMiddlewareServices,
  copyResponseCookies,
};

export type { IAuthAdminService, IAuthService } from "@services/interfaces/auth";
export type { IDatabaseClient, IQueryBuilder } from "@services/interfaces/database";
export type { IStorageService } from "@services/interfaces/storage";
export type {
  AuthError,
  AuthSession,
  AuthUser,
  DatabaseError,
  DatabaseResult,
} from "@services/interfaces/types";
