export type AppLocale = (typeof APP_LOCALES)[number];
export type LocalizedPathname = keyof typeof LOCALIZED_PATHS;

export const APP_LOCALES = ["en", "tr", "ru", "de"] as const;

export const LOCALE_CONFIG: Record<AppLocale, { countryCode: string; label: string }> = {
  en: { countryCode: "US", label: "English" },
  tr: { countryCode: "TR", label: "Türkçe" },
  ru: { countryCode: "RU", label: "Русский" },
  de: { countryCode: "DE", label: "Deutsch" },
};


const LOCALIZED_PATHS = {
  "/invite/accept": {
    en: "/invite/accept",
    tr: "/davet/kabul-et",
    ru: "/priglasheniye/prinyat",
    de: "/einladung/annehmen",
  },
  "/login": {
    en: "/login",
    tr: "/giris-yap",
    ru: "/vhod",
    de: "/anmelden",
  },
  "/onboarding": {
    en: "/onboarding",
    tr: "/ilk-kurulum",
    ru: "/pervaya-nastroyka",
    de: "/einrichtung",
  },
  "/platform-onboarding": {
    en: "/platform-onboarding",
    tr: "/platform-kurulum",
    ru: "/platform-nachalo",
    de: "/platform-einrichtung",
  },
  "/admin": {
    en: "/admin",
    tr: "/admin",
    ru: "/admin",
    de: "/admin",
  },
  "/reset-password": {
    en: "/reset-password",
    tr: "/sifre-sifirla",
    ru: "/sbros-parolya",
    de: "/passwort-zuruecksetzen",
  },
  "/workspaces": {
    en: "/workspaces",
    tr: "/calisma-alanlari",
    ru: "/rabochie-prostranstva",
    de: "/arbeitsbereiche",
  },
} as const;

export const DEFAULT_LOCALE: AppLocale = "en";

const SUPPORTED_LOCALES = new Set<string>(APP_LOCALES);

export function normalizeLocale(locale?: string | null): AppLocale {
  return locale && SUPPORTED_LOCALES.has(locale) ? (locale as AppLocale) : DEFAULT_LOCALE;
}

export function getLocaleFromPathname(pathname?: string | null): AppLocale | null {
  const firstSegment = pathname?.split("/").filter(Boolean)[0];
  return firstSegment && SUPPORTED_LOCALES.has(firstSegment) ? (firstSegment as AppLocale) : null;
}

export function getPathnameWithoutLocale(pathname: string): string {
  const locale = getLocaleFromPathname(pathname);
  if (!locale) {
    return pathname || "/";
  }

  const withoutPrefix = pathname.slice(`/${locale}`.length);
  return withoutPrefix || "/";
}

export function isLocaleOnlyNavigation(
  previous: { pathname: string; pathnameWithoutLocale: string },
  next: { pathname: string; pathnameWithoutLocale: string }
): boolean {
  return (
    previous.pathname === next.pathname ||
    previous.pathnameWithoutLocale === next.pathnameWithoutLocale
  );
}

export function getLocaleFromUrl(url?: string | null): AppLocale | null {
  if (!url) return null;

  try {
    return getLocaleFromPathname(new URL(url).pathname);
  } catch {
    return null;
  }
}

export async function getActiveLocale(): Promise<AppLocale> {
  try {
    const { getLocale } = await import("next-intl/server");
    return normalizeLocale(await getLocale());
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function getLocalizedPath(pathname: LocalizedPathname, locale: string): string {
  const normalizedLocale = normalizeLocale(locale);
  const pathConfig = LOCALIZED_PATHS[pathname];
  const path = pathConfig[normalizedLocale] ?? pathConfig[DEFAULT_LOCALE] ?? pathname;

  return normalizedLocale === DEFAULT_LOCALE ? path : `/${normalizedLocale}${path}`;
}
