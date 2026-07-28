export const TENANT_ONBOARDING_PATH = "/onboarding" as const;
export const PLATFORM_ONBOARDING_PATH = "/platform-onboarding" as const;

export type PostAuthDestinationPath =
  | typeof PLATFORM_ONBOARDING_PATH
  | typeof TENANT_ONBOARDING_PATH
  | "/admin"
  | "/workspaces";
