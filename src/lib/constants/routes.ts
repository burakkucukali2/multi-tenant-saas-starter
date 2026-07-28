export const PUBLIC_ROUTES = new Set([
  "/",
  "/login",
  "/banned",
  "/deleted",
  "/forgot-password",
  "/reset-password",
  "/terms",
  "/privacy",
  "/platform-onboarding",
  "/invite/accept",
]);

export const ROUTES = {
  home: "/",
  login: "/login",
  onboarding: "/onboarding",
  platformOnboarding: "/platform-onboarding",
  admin: "/admin",
  workspaces: "/workspaces",
  workspace: (slug: string) => `/workspaces/${slug}`,
} as const;
