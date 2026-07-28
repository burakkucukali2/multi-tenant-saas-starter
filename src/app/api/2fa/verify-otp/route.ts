import { AppError } from "@lib/server/errors";
import { requireActiveProfile, requireUser } from "@lib/server/guard";
import {
  disableTwoFactorService,
  enableTwoFactorService,
  verifyOtpService,
} from "@modules/otp/otp.service";
import { buildVerifyOtpSchema } from "@modules/otp/schema/otp.schema";
import { getActiveLocale, getLocaleFromUrl } from "@lib/i18n/locale";
import { parseJsonBody } from "@lib/security/request";
import { getTranslations } from "next-intl/server";
import { createServiceRoleDatabaseClient } from "@services/index";
import { createServerServices } from "@services/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const locale = getLocaleFromUrl(req.headers.get("referer")) ?? (await getActiveLocale());
    const tValidation = await getTranslations({ locale, namespace: "auth.mfa.validation" });
    const bodyResult = await parseJsonBody(req);
    if (!bodyResult.ok) {
      return bodyResult.response;
    }
    const parsed = buildVerifyOtpSchema({
      codeFormat: tValidation("codeFormat"),
      emailInvalid: tValidation("emailInvalid"),
    }).safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { code, purpose } = parsed.data;

    const { db, auth } = await createServerServices();
    const user = await requireUser(auth);
    await requireActiveProfile(db, user.id);

    const serviceDb = createServiceRoleDatabaseClient();

    const result = await verifyOtpService(serviceDb, user.id, code);

    if (!result.success) {
      const statusMap: Record<string, number> = {
        not_found: 404,
        expired: 410,
        too_many_attempts: 429,
        invalid: 422,
      };
      return NextResponse.json(
        { error: result.reason },
        { status: statusMap[result.reason] ?? 422 }
      );
    }

    if (purpose === "enable_2fa") {
      await enableTwoFactorService(serviceDb, user.id);
    } else if (purpose === "disable_2fa") {
      await disableTwoFactorService(serviceDb, user.id);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[2fa/verify-otp]", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
