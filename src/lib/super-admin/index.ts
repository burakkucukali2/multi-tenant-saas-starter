export {
  getSuperAdminEmail,
  isSuperAdminBootstrapEnabled,
  isSuperAdminDesignatedEmail,
} from "@lib/super-admin/config";
export {
  bootstrapSuperAdminRPC,
  getSuperAdminUserId,
  type BootstrapSuperAdminResult,
} from "@lib/super-admin/bootstrap.repository";
export {
  tryBootstrapSuperAdminService,
  type TryBootstrapSuperAdminResult,
} from "@lib/super-admin/bootstrap.service";
export { warnSuperAdminConfigDrift } from "@lib/super-admin/drift";
export { establishAuthenticatedSession } from "@lib/super-admin/session-hooks";
export { isSuperAdminBoundUser, isSuperAdminUser } from "@lib/super-admin/bound";
