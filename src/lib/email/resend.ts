import deMessages from "@/messages/de.json";
import enMessages from "@/messages/en.json";
import ruMessages from "@/messages/ru.json";
import trMessages from "@/messages/tr.json";
import { Resend } from "resend";

import { getLocalizedPath, normalizeLocale } from "@lib/i18n/locale";

export const resend = new Resend(process.env.RESEND_API_KEY);

const RESEND_FROM_DOMAIN = process.env.RESEND_FROM_DOMAIN ?? "resend.dev";
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "Launchpad";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const EMAIL_MESSAGES = {
  en: enMessages.email,
  tr: trMessages.email,
  ru: ruMessages.email,
  de: deMessages.email,
} as const;

type EmailNamespace = keyof typeof EMAIL_MESSAGES.en;
type EmailKey<TNamespace extends EmailNamespace> = keyof (typeof EMAIL_MESSAGES.en)[TNamespace];
type TemplateValues = Record<string, string>;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]/g, " ").trim();
}

function from(prefix: string, name?: string) {
  const address = `${prefix}@${RESEND_FROM_DOMAIN}`;
  return name ? `${sanitizeHeader(name)} <${address}>` : address;
}

function absoluteUrl(path: string): string {
  return new URL(path, APP_URL).toString();
}

function t<TNamespace extends EmailNamespace>(
  locale: string | undefined,
  namespace: TNamespace,
  key: EmailKey<TNamespace>,
  values: TemplateValues = {}
): string {
  const normalizedLocale = normalizeLocale(locale);
  const template =
    EMAIL_MESSAGES[normalizedLocale]?.[namespace]?.[key] ?? EMAIL_MESSAGES.en[namespace][key];

  return String(template).replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

export async function sendInviteEmail({
  to,
  inviterName,
  workspaceName,
  token,
  locale,
}: {
  to: string;
  inviterName: string;
  workspaceName: string;
  token: string;
  locale?: string;
}) {
  const normalizedLocale = normalizeLocale(locale);
  const acceptUrl = absoluteUrl(
    `${getLocalizedPath("/invite/accept", normalizedLocale)}?token=${encodeURIComponent(token)}`
  );
  const safeInviterName = escapeHtml(inviterName);
  const safeWorkspaceName = escapeHtml(workspaceName);

  await resend.emails.send({
    from: from("invites", workspaceName),
    to,
    subject: t(normalizedLocale, "invite", "subject", {
      workspaceName: sanitizeHeader(workspaceName),
    }),
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 16px">
        <h2 style="margin:0 0 8px">${t(normalizedLocale, "invite", "heading")}</h2>
        <p style="color:#555;margin:0 0 24px">
          ${t(normalizedLocale, "invite", "body", {
            inviterName: `<strong>${safeInviterName}</strong>`,
            workspaceName: `<strong>${safeWorkspaceName}</strong>`,
          })}
        </p>
        <a
          href="${escapeHtml(acceptUrl)}"
          style="display:inline-block;background:#111;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-size:14px"
        >
          ${t(normalizedLocale, "invite", "cta")}
        </a>
        <p style="color:#999;font-size:12px;margin:24px 0 0">
          ${t(normalizedLocale, "invite", "footer")}
        </p>
      </div>
    `,
  });
}

export async function sendPlatformAdminInviteEmail({
  to,
  inviterName,
  token,
  locale,
}: {
  to: string;
  inviterName: string;
  token: string;
  locale?: string;
}) {
  const normalizedLocale = normalizeLocale(locale);
  const safeInviterName = escapeHtml(inviterName);
  const acceptUrl = absoluteUrl(
    `${getLocalizedPath("/invite/accept", normalizedLocale)}?token=${encodeURIComponent(token)}&type=platform`
  );

  await resend.emails.send({
    from: from("invites", APP_NAME),
    to,
    subject: t(normalizedLocale, "platformAdminInvite", "subject", {
      appName: sanitizeHeader(APP_NAME),
    }),
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 16px">
        <h2 style="margin:0 0 8px">${t(normalizedLocale, "platformAdminInvite", "heading")}</h2>
        <p style="color:#555;margin:0 0 24px">
          ${t(normalizedLocale, "platformAdminInvite", "body", {
            inviterName: `<strong>${safeInviterName}</strong>`,
            appName: `<strong>${escapeHtml(APP_NAME)}</strong>`,
          })}
        </p>
        <a
          href="${escapeHtml(acceptUrl)}"
          style="display:inline-block;background:#111;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-size:14px"
        >
          ${t(normalizedLocale, "platformAdminInvite", "cta")}
        </a>
        <p style="color:#999;font-size:12px;margin:24px 0 0">
          ${t(normalizedLocale, "platformAdminInvite", "footer")}
        </p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail({
  to,
  resetUrl,
  locale,
}: {
  to: string;
  resetUrl: string;
  locale?: string;
}) {
  const normalizedLocale = normalizeLocale(locale);

  await resend.emails.send({
    from: from("auth", APP_NAME),
    to,
    subject: t(normalizedLocale, "passwordReset", "subject"),
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 16px">
        <h2 style="margin:0 0 8px">${t(normalizedLocale, "passwordReset", "heading")}</h2>
        <p style="color:#555;margin:0 0 24px">
          ${t(normalizedLocale, "passwordReset", "body", {
            appName: `<strong>${escapeHtml(APP_NAME)}</strong>`,
          })}
        </p>
        <a
          href="${escapeHtml(resetUrl)}"
          style="display:inline-block;background:#111;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-size:14px"
        >
          ${t(normalizedLocale, "passwordReset", "cta")}
        </a>
        <p style="color:#999;font-size:12px;margin:24px 0 0">
          ${t(normalizedLocale, "passwordReset", "footer")}
        </p>
      </div>
    `,
  });
}

export async function sendOAuthOnlyPasswordResetEmail({
  to,
  providers,
  locale,
}: {
  to: string;
  providers: string;
  locale?: string;
}) {
  const normalizedLocale = normalizeLocale(locale);
  const loginUrl = absoluteUrl(getLocalizedPath("/login", normalizedLocale));

  await resend.emails.send({
    from: from("auth", APP_NAME),
    to,
    subject: t(normalizedLocale, "passwordResetOAuthOnly", "subject", {
      providers: sanitizeHeader(providers),
    }),
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 16px">
        <h2 style="margin:0 0 8px">${t(normalizedLocale, "passwordResetOAuthOnly", "heading")}</h2>
        <p style="color:#555;margin:0 0 24px">
          ${t(normalizedLocale, "passwordResetOAuthOnly", "body", {
            appName: `<strong>${escapeHtml(APP_NAME)}</strong>`,
            providers: `<strong>${escapeHtml(providers)}</strong>`,
          })}
        </p>
        <a
          href="${escapeHtml(loginUrl)}"
          style="display:inline-block;background:#111;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-size:14px"
        >
          ${t(normalizedLocale, "passwordResetOAuthOnly", "cta")}
        </a>
        <p style="color:#999;font-size:12px;margin:24px 0 0">
          ${t(normalizedLocale, "passwordResetOAuthOnly", "footer")}
        </p>
      </div>
    `,
  });
}

function formatPasswordChangedTimestamp(iso: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(normalizeLocale(locale), {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export async function sendPasswordChangedEmail({
  to,
  changedAt,
  locale,
}: {
  to: string;
  changedAt: string;
  locale?: string;
}) {
  const normalizedLocale = normalizeLocale(locale);
  const contactUrl =
    process.env.NEXT_PUBLIC_SUPPORT_URL ??
    process.env.NEXT_PUBLIC_CONTACT_SALES_URL ??
    absoluteUrl(getLocalizedPath("/login", normalizedLocale));
  const formattedAt = formatPasswordChangedTimestamp(changedAt, normalizedLocale);

  await resend.emails.send({
    from: from("noreply", APP_NAME),
    to,
    subject: t(normalizedLocale, "passwordChanged", "subject", {
      appName: sanitizeHeader(APP_NAME),
    }),
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 16px">
        <h2 style="margin:0 0 8px">${t(normalizedLocale, "passwordChanged", "heading")}</h2>
        <p style="color:#555;margin:0 0 24px">
          ${t(normalizedLocale, "passwordChanged", "body", {
            appName: `<strong>${escapeHtml(APP_NAME)}</strong>`,
            changedAt: `<strong>${escapeHtml(formattedAt)}</strong>`,
          })}
        </p>
        <a
          href="${escapeHtml(contactUrl)}"
          style="display:inline-block;background:#111;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-size:14px"
        >
          ${t(normalizedLocale, "passwordChanged", "cta")}
        </a>
        <p style="color:#999;font-size:12px;margin:24px 0 0">
          ${t(normalizedLocale, "passwordChanged", "footer")}
        </p>
      </div>
    `,
  });
}

export async function sendOtpEmail({
  to,
  otp,
  locale,
}: {
  to: string;
  otp: string;
  locale?: string;
}) {
  const normalizedLocale = normalizeLocale(locale);
  const expiration = t(normalizedLocale, "otp", "expiration");

  await resend.emails.send({
    from: from("auth", APP_NAME),
    to,
    subject: t(normalizedLocale, "otp", "subject", {
      appName: sanitizeHeader(APP_NAME),
    }),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px 16px">
        <h2 style="margin:0 0 8px">${t(normalizedLocale, "otp", "heading")}</h2>
        <p style="color:#555;margin:0 0 24px">
          ${t(normalizedLocale, "otp", "body", {
            expiration: `<strong>${escapeHtml(expiration)}</strong>`,
          })}
        </p>
        <div style="background:#f4f4f5;border-radius:8px;padding:24px;text-align:center;margin:0 0 24px">
          <span style="font-size:36px;font-weight:700;letter-spacing:8px;font-family:monospace;color:#111">${escapeHtml(otp)}</span>
        </div>
        <p style="color:#999;font-size:12px;margin:0">
          ${t(normalizedLocale, "otp", "footer")}
        </p>
      </div>
    `,
  });
}

export async function sendVerificationEmail({
  to,
  verificationUrl,
  locale,
}: {
  to: string;
  verificationUrl: string;
  locale?: string;
}) {
  const normalizedLocale = normalizeLocale(locale);

  await resend.emails.send({
    from: from("auth", APP_NAME),
    to,
    subject: t(normalizedLocale, "verification", "subject"),
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 16px">
        <h2 style="margin:0 0 8px">${t(normalizedLocale, "verification", "heading")}</h2>
        <p style="color:#555;margin:0 0 24px">
          ${t(normalizedLocale, "verification", "body", {
            appName: `<strong>${escapeHtml(APP_NAME)}</strong>`,
          })}
        </p>
        <a
          href="${escapeHtml(verificationUrl)}"
          style="display:inline-block;background:#111;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-size:14px"
        >
          ${t(normalizedLocale, "verification", "cta")}
        </a>
        <p style="color:#999;font-size:12px;margin:24px 0 0">
          ${t(normalizedLocale, "verification", "footer")}
        </p>
      </div>
    `,
  });
}
