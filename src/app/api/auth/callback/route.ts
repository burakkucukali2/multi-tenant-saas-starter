import {
  isPlatformInviteAuthCallback,
  parsePlatformInviteTokenFromPath,
} from "@lib/invite/platform-invite-path";
import type { LocalizedPathname } from "@lib/i18n/locale";
import { getLocalizedPath, normalizeLocale } from "@lib/i18n/locale";
import { buildPlatformInviteOnboardingPath } from "@lib/invite/platform-invite-path";
import { isSafeRedirectPath } from "@lib/security/redirect";
import { resolvePlatformInvitePostAuthRedirect } from "@modules/auth/auth.platform-invite.service";
import { establishAuthenticatedSession } from "@lib/super-admin/session-hooks";
import { resolvePostAuthDestination } from "@modules/auth/auth.post-auth.service";
import { copyResponseCookies, createRouteHandlerServices } from "@services/index";
import { NextRequest, NextResponse } from "next/server";

function platformInviteAuthErrorRedirect(
  origin: string,
  locale: ReturnType<typeof normalizeLocale>,
  next: string | null,
  errorCode: string
): NextResponse {
  const token = next ? parsePlatformInviteTokenFromPath(next) : null;
  if (token) {
    const acceptPath = getLocalizedPath("/invite/accept", locale);
    const query = `?token=${encodeURIComponent(token)}&type=platform&error=${errorCode}`;
    return NextResponse.redirect(`${origin}${acceptPath}${query}`);
  }
  return NextResponse.redirect(
    `${origin}${getLocalizedPath("/login", locale)}?error=${errorCode}`
  );
}

export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  const type = searchParams.get("type");
  const next = searchParams.get("next");
  const locale = normalizeLocale(searchParams.get("locale"));
  const localizedUrl = (pathname: Parameters<typeof getLocalizedPath>[0], query?: string) =>
    `${origin}${getLocalizedPath(pathname, locale)}${query ?? ""}`;

  const isPlatformInviteFlow = isPlatformInviteAuthCallback(next);

  if (!code) {
    if (isPlatformInviteFlow) {
      return platformInviteAuthErrorRedirect(origin, locale, next, "missing_code");
    }
    return NextResponse.redirect(localizedUrl("/login", "?error=missing_code"));
  }

  const cookieResponse = NextResponse.next({ request: req });
  const { db, auth } = createRouteHandlerServices(req, cookieResponse);
  const { data: sessionData, error } = await auth.exchangeCodeForSession(code);

  if (error) {
    if (isPlatformInviteFlow) {
      return platformInviteAuthErrorRedirect(origin, locale, next, "auth_failed");
    }
    return NextResponse.redirect(localizedUrl("/login", "?error=auth_failed"));
  }

  if (type === "recovery") {
    const response = NextResponse.redirect(localizedUrl("/reset-password"));
    copyResponseCookies(cookieResponse, response);
    return response;
  }

  const { data: userData } = await auth.getUser();
  const user = userData?.user ?? sessionData?.user ?? null;
  const userId = user?.id;
  const userEmail = user?.email;

  let redirectPath = localizedUrl("/workspaces");

  if (userId && user) {
    await establishAuthenticatedSession(db, userId, userEmail ?? undefined);

    const platformRedirect = await resolvePlatformInvitePostAuthRedirect(db, user, locale);
    if (platformRedirect) {
      redirectPath = `${origin}${platformRedirect}`;
    } else if (isPlatformInviteFlow) {
      redirectPath = `${origin}${buildPlatformInviteOnboardingPath(locale)}`;
    } else {
      const destination = await resolvePostAuthDestination(
        db,
        userId,
        userEmail ?? undefined,
        locale
      );
      redirectPath = `${origin}${getLocalizedPath(destination as LocalizedPathname, locale)}`;
    }
  } else if (next && isSafeRedirectPath(next)) {
    redirectPath = `${origin}${next}`;
  }

  const response = NextResponse.redirect(redirectPath);
  copyResponseCookies(cookieResponse, response);
  return response;
}
