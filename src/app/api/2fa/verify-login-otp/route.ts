import { getTwoFactorEnabledByEmail } from "@modules/otp/otp.repository";
import { verifyOtpService } from "@modules/otp/otp.service";
import { buildVerifyLoginOtpSchema } from "@modules/otp/schema/otp.schema";
import { getActiveLocale, getLocaleFromUrl } from "@lib/i18n/locale";
import { parseJsonBody } from "@lib/security/request";
import { AppError } from "@lib/server/errors";
import { getTranslations } from "next-intl/server";
import { createServiceRoleDatabaseClient } from "@services/index";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const locale = getLocaleFromUrl(req.headers.get("referer")) ?? (await getActiveLocale());
    const tValidation = await getTranslations({ locale, namespace: "auth.mfa.validation" });
    const bodyResult = await parseJsonBody(req);
    if (!bodyResult.ok) {
      return bodyResult.response;
    }
    const parsed = buildVerifyLoginOtpSchema({
      codeFormat: tValidation("codeFormat"),
      emailInvalid: tValidation("emailInvalid"),
    }).safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { email, code } = parsed.data;
    const serviceSupabase = createServiceRoleDatabaseClient();

    const profile = await getTwoFactorEnabledByEmail(serviceSupabase, email.toLowerCase());
    if (!profile) {
      return NextResponse.json({ error: "invalid" }, { status: 422 });
    }

    const result = await verifyOtpService(serviceSupabase, profile.userId, code);

    if (!result.success) {
      const statusMap: Record<string, number> = {
        not_found: 422,
        expired: 410,
        too_many_attempts: 429,
        invalid: 422,
      };
      return NextResponse.json(
        { error: result.reason },
        { status: statusMap[result.reason] ?? 422 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[2fa/verify-login-otp]", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
