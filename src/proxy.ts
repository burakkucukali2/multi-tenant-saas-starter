import { routing } from "@/i18n/routing";

import { PUBLIC_ROUTES } from "@lib/constants/routes";

import { normalizeLocale } from "@lib/i18n/locale";

import { resolvePostAuthDestination } from "@modules/auth/auth.post-auth.service";

import { updateSession } from "@lib/proxy/update-session";

import { withSecurityHeaders } from "@lib/security/apply-response-security";

import { enforceCsrf } from "@lib/security/csrf";

import { enforceApiRateLimit } from "@lib/proxy/api-rate-limit";

import { enforceBodySizeLimit, enforceJsonContentType } from "@lib/security/request";

import createIntlMiddleware from "next-intl/middleware";

import { NextRequest, NextResponse } from "next/server";



const LOCALE_SET = new Set(routing.locales);

const DEFAULT_LOCALE = routing.defaultLocale;



const localizedToCanonical = new Map<string, string>();

for (const [canonical, localized] of Object.entries(routing.pathnames ?? {})) {

  if (typeof localized === "string") continue;

  for (const localePath of Object.values(localized)) {

    if (localePath !== canonical) {

      localizedToCanonical.set(localePath, canonical);

    }

  }

}



const canonicalToLocalized = new Map<string, Record<string, string>>();

for (const [canonical, localized] of Object.entries(routing.pathnames ?? {})) {

  if (typeof localized === "string") continue;

  canonicalToLocalized.set(canonical, localized as Record<string, string>);

}



const intlMiddleware = createIntlMiddleware(routing);



function toCanonicalPath(pathname: string): string {

  let base = pathname;

  for (const locale of LOCALE_SET) {

    const prefix = `/${locale}`;

    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {

      base = pathname.slice(prefix.length) || "/";

      break;

    }

  }

  return localizedToCanonical.get(base) ?? base;

}



function detectLocale(pathname: string): string {

  for (const locale of LOCALE_SET) {

    const prefix = `/${locale}`;

    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {

      return locale;

    }

  }

  return DEFAULT_LOCALE;

}



function localizedPathForLocale(canonical: string, locale: string): string {

  const localizedPaths = canonicalToLocalized.get(canonical);

  const segment = localizedPaths?.[locale] ?? canonical;

  const prefix = locale !== DEFAULT_LOCALE ? `/${locale}` : "";

  return `${prefix}${segment}`;

}



function loginUrlForLocale(locale: string, origin: string, next?: string): URL {

  const loginPath = localizedPathForLocale("/login", locale);

  const url = new URL(loginPath, origin);

  if (next) url.searchParams.set("next", next);

  return url;

}



function redirectForLocale(locale: string, origin: string, canonical: string): URL {

  return new URL(localizedPathForLocale(canonical, locale), origin);

}



function isPublicRoute(canonical: string): boolean {

  return PUBLIC_ROUTES.has(canonical) || canonical.startsWith("/api/auth");

}



function isLoginRoute(canonical: string): boolean {

  return canonical === "/login";

}



function isApiRoute(pathname: string): boolean {

  return pathname.startsWith("/api/");

}



function handleApiSecurity(req: NextRequest): NextResponse | null {

  const rateLimitResponse = enforceApiRateLimit(req);

  if (rateLimitResponse) {

    return withSecurityHeaders(rateLimitResponse);

  }



  const csrfResponse = enforceCsrf(req);

  if (csrfResponse) {

    return withSecurityHeaders(csrfResponse);

  }



  const bodySizeResponse = enforceBodySizeLimit(req);

  if (bodySizeResponse) {

    return withSecurityHeaders(bodySizeResponse);

  }



  if (req.nextUrl.pathname !== "/api/stripe/webhook") {

    const contentTypeResponse = enforceJsonContentType(req);

    if (contentTypeResponse) {

      return withSecurityHeaders(contentTypeResponse);

    }

  }



  return null;

}



export async function proxy(req: NextRequest) {

  const { pathname } = req.nextUrl;



  for (const locale of LOCALE_SET) {

    if (pathname.startsWith(`/${locale}/api/`)) {

      const url = req.nextUrl.clone();

      url.pathname = pathname.slice(locale.length + 1);

      return NextResponse.rewrite(url);

    }

  }



  if (isApiRoute(pathname)) {

    const blocked = handleApiSecurity(req);

    if (blocked) {

      return blocked;

    }

    return withSecurityHeaders(NextResponse.next());

  }



  const canonical = toCanonicalPath(pathname);

  const locale = detectLocale(pathname);



  const intlResponse = intlMiddleware(req);



  const { user, db, response: sessionResponse } = await updateSession(req);



  if (!user && !isPublicRoute(canonical)) {

    return withSecurityHeaders(

      NextResponse.redirect(loginUrlForLocale(locale, req.nextUrl.origin, pathname))

    );

  }



  if (user && isLoginRoute(canonical)) {

    const appLocale = normalizeLocale(locale);

    const email = user.email ?? undefined;

    const destination = await resolvePostAuthDestination(

      db,

      user.id,

      email,

      appLocale

    );

    return withSecurityHeaders(

      NextResponse.redirect(redirectForLocale(appLocale, req.nextUrl.origin, destination))

    );

  }



  const final = intlResponse ?? sessionResponse;

  for (const { name, value, ...options } of sessionResponse.cookies.getAll()) {

    final.cookies.set(name, value, options);

  }



  return withSecurityHeaders(final);

}



export const config = {

  matcher: [

    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",

  ],

};


