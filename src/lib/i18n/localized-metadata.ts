import type { Metadata } from "next";
import type { AppLocale } from "@lib/i18n/locale";
import { APP_LOCALES } from "@lib/i18n/locale";
import type {
  BuildLocalizedPageMetadataArgs,
  StaticMetadataPageKey,
} from "@lib/i18n/metadata-page-keys";
import { mergePageMetadataCopy } from "@lib/i18n/page-metadata-messages";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import enMessages from "@/messages/en.json";

type MessagesFile = typeof enMessages;

async function loadMessages(locale: AppLocale): Promise<MessagesFile> {
  switch (locale) {
    case "en":
      return enMessages;
    case "tr":
      return (await import("@/messages/tr.json")).default;
    case "ru":
      return (await import("@/messages/ru.json")).default;
    case "de":
      return (await import("@/messages/de.json")).default;
    default:
      return enMessages;
  }
}

const OG_LOCALE: Record<AppLocale, string> = {
  en: "en_US",
  tr: "tr_TR",
  ru: "ru_RU",
  de: "de_DE",
};

const STATIC_HREF: Record<StaticMetadataPageKey, Parameters<typeof getPathname>[0]["href"]> = {
  home: "/",
  login: "/login",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  verify2fa: "/verify-2fa",
  onboarding: "/onboarding",
  platformOnboarding: "/platform-onboarding",
  banned: "/banned",
  deleted: "/deleted",
  inviteAccept: "/invite/accept",
  themeCheckPage: "/theme-check-page",
  privacy: "/privacy",
  terms: "/terms",
  workspaces: "/workspaces",
  admin: "/admin",
  adminAuditLogs: "/admin/audit-logs",
  adminBilling: "/admin/billing",
  adminPlans: "/admin/plans",
  adminPromoCodes: "/admin/promo-codes",
  adminReferrals: "/admin/referrals",
  adminUsage: "/admin/usage",
  adminUsers: "/admin/users",
  adminWorkspaces: "/admin/workspaces",
  adminEnterprise: "/admin/enterprise",
  adminLegal: "/admin/legal",
  adminPlatformAdmins: "/admin/platform-admins",
  profile: "/profile",
};

function hrefForPage(args: BuildLocalizedPageMetadataArgs): Parameters<typeof getPathname>[0]["href"] {
  if (args.page === "workspaceDashboard") {
    return { pathname: "/workspaces/[slug]", params: { slug: args.slug } };
  }
  if (args.page === "workspaceProjects") {
    return { pathname: "/workspaces/[slug]/projects", params: { slug: args.slug } };
  }
  if (args.page === "workspaceSettings") {
    return { pathname: "/workspaces/[slug]/settings", params: { slug: args.slug } };
  }
  if (args.page === "workspaceBilling") {
    return { pathname: "/workspaces/[slug]/settings/billing", params: { slug: args.slug } };
  }
  if (args.page === "workspacePaymentMethods") {
    return {
      pathname: "/workspaces/[slug]/settings/payment-methods",
      params: { slug: args.slug },
    };
  }
  if (args.page === "workspaceInvoices") {
    return {
      pathname: "/workspaces/[slug]/settings/invoices",
      params: { slug: args.slug },
    };
  }
  return STATIC_HREF[args.page as StaticMetadataPageKey];
}

export function getAppMetadataBaseUrl(): URL {
  return new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000");
}

export async function buildLocalizedPageMetadata(
  args: BuildLocalizedPageMetadataArgs
): Promise<Metadata> {
  const { locale } = args;
  const normalizedLocale = APP_LOCALES.includes(locale as AppLocale)
    ? (locale as AppLocale)
    : ("en" as AppLocale);

  const localized = await loadMessages(normalizedLocale);
  const copy = mergePageMetadataCopy(args.page, localized, enMessages);
  const href = hrefForPage(args);
  const base = getAppMetadataBaseUrl();
  const canonicalPath = getPathname({ href, locale: normalizedLocale });
  const canonicalUrl = new URL(canonicalPath, base).toString();
  const languages: Record<string, string> = {
    "x-default": new URL(getPathname({ href, locale: routing.defaultLocale }), base).toString(),
  };
  for (const loc of routing.locales) {
    const path = getPathname({ href, locale: loc });
    languages[loc] = new URL(path, base).toString();
  }
  const siteName = localized.metadata.siteName ?? enMessages.metadata.siteName;
  const ogLocale = OG_LOCALE[normalizedLocale];

  return {
    title: { absolute: copy.title },
    description: copy.description,
    alternates: { canonical: canonicalUrl, languages },
    openGraph: {
      type: "website",
      locale: ogLocale,
      url: canonicalUrl,
      siteName,
      title: copy.title,
      description: copy.description,
    },
    twitter: {
      card: "summary",
      title: copy.title,
      description: copy.description,
    },
  };
}
