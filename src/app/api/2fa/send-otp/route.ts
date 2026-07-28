import { issueOtpService } from "@modules/otp/otp.service";
import { buildSendOtpSchema } from "@modules/otp/schema/otp.schema";
import { createServiceRoleDatabaseClient } from "@services/index";
import { createServerServices } from "@services/server";
import { NextRequest, NextResponse } from "next/server";

import { sendOtpEmail } from "@lib/email/resend";
import { getActiveLocale, getLocaleFromUrl } from "@lib/i18n/locale";
import { checkRateLimit } from "@lib/rate-limit/in-memory";
import { RATE_LIMIT_PRESETS } from "@lib/security/rate-limit/presets";
import { parseJsonBody } from "@lib/security/request";
import { AppError } from "@lib/server/errors";
import { requireActiveProfile, requireUser } from "@lib/server/guard";

const userRateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkUserRateLimit(userId: string): boolean {
  return checkRateLimit(
    userRateLimitMap,
    userId,
    RATE_LIMIT_PRESETS.otpSend.maxRequests,
    RATE_LIMIT_PRESETS.otpSend.windowMs
  );
}

export async function POST(req: NextRequest) {
  try {
    const locale = getLocaleFromUrl(req.headers.get("referer")) ?? (await getActiveLocale());
    const bodyResult = await parseJsonBody(req);
    if (!bodyResult.ok) {
      return bodyResult.response;
    }
    const parsed = buildSendOtpSchema().safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { db, auth } = await createServerServices();
    const user = await requireUser(auth);
    await requireActiveProfile(db, user.id);

    if (!checkUserRateLimit(user.id)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before requesting a new code." },
        { status: 429 }
      );
    }

    const serviceDb = createServiceRoleDatabaseClient();
    const otp = await issueOtpService(serviceDb, user.id);

    const email = user.email;
    if (!email) {
      return NextResponse.json({ error: "No email on account" }, { status: 400 });
    }

    await sendOtpEmail({ to: email, otp, locale });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[2fa/send-otp]", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
