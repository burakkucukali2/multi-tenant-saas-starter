import { requestPasswordResetService } from "@modules/password-reset/password-reset.service";
import { buildForgotPasswordRequestSchema } from "@modules/password-reset/schema/password-reset.schema";
import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";
import { NextRequest, NextResponse } from "next/server";

import { getActiveLocale, getLocaleFromUrl } from "@lib/i18n/locale";
import { getClientIp } from "@lib/server/client-ip";
import { parseJsonBody } from "@lib/security/request";

export async function POST(req: NextRequest) {
  try {
    const locale = getLocaleFromUrl(req.headers.get("referer")) ?? (await getActiveLocale());
    const bodyResult = await parseJsonBody(req);
    if (!bodyResult.ok) {
      return bodyResult.response;
    }
    const parsed = buildForgotPasswordRequestSchema().safeParse(bodyResult.data);

    if (!parsed.success) {
      return NextResponse.json({ ok: true });
    }

    const supabase = createServiceRoleDatabaseClient() as unknown as IDatabaseClient;
    await requestPasswordResetService(supabase, {
      email: parsed.data.email,
      locale,
      requestIp: getClientIp(req.headers),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[auth/forgot-password]", err);
    return NextResponse.json({ ok: true });
  }
}
