import { completePasswordResetService } from "@modules/password-reset/password-reset.service";
import { buildCompletePasswordResetSchema } from "@modules/password-reset/schema/password-reset.schema";
import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";
import { NextRequest, NextResponse } from "next/server";

import { getActiveLocale, getLocaleFromUrl } from "@lib/i18n/locale";
import { parseJsonBody } from "@lib/security/request";

export async function POST(req: NextRequest) {
  try {
    const locale = getLocaleFromUrl(req.headers.get("referer")) ?? (await getActiveLocale());
    const bodyResult = await parseJsonBody(req);
    if (!bodyResult.ok) {
      return bodyResult.response;
    }
    const parsed = buildCompletePasswordResetSchema().safeParse(bodyResult.data);

    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "weak_password" }, { status: 400 });
    }

    const supabase = createServiceRoleDatabaseClient() as unknown as IDatabaseClient;
    const result = await completePasswordResetService(supabase, {
      token: parsed.data.token,
      password: parsed.data.password,
      locale,
    });

    if (!result.ok) {
      const status =
        result.error === "invalid_token" ||
        result.error === "expired_token" ||
        result.error === "used_token"
          ? 400
          : 422;

      return NextResponse.json({ ok: false, error: result.error }, { status });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth/reset-password]", err);
    return NextResponse.json({ ok: false, error: "update_failed" }, { status: 500 });
  }
}
