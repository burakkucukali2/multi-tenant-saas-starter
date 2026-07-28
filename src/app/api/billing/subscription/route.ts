import { createRequestContext } from "@lib/server/context";
import { AppError } from "@lib/server/errors";
import { AppError as ModuleAppError } from "@lib/app-error";
import { z } from "zod";
import { getWorkspaceSubscriptionService } from "@modules/billing/billing.service";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const noStoreJson = {
  "Cache-Control": "private, no-store, must-revalidate",
} as const;

export async function GET(req: NextRequest) {
  try {
    const { user, supabase } = await createRequestContext();

    const workspaceId = req.nextUrl.searchParams.get("workspaceId");

    if (!workspaceId || !z.string().uuid().safeParse(workspaceId).success) {
      return NextResponse.json(
        { error: "workspaceId is required" },
        { status: 400, headers: noStoreJson }
      );
    }

    const subscription = await getWorkspaceSubscriptionService(supabase, user.id, workspaceId);

    return NextResponse.json(
      { subscription: subscription ?? null },
      { headers: noStoreJson }
    );
  } catch (err: unknown) {
    if (err instanceof AppError || err instanceof ModuleAppError) {
      return NextResponse.json(
        { error: err.message, code: err instanceof AppError ? err.code : undefined },
        { status: err.status, headers: noStoreJson }
      );
    }

    console.error(err);

    return NextResponse.json(
      { error: "Internal error" },
      { status: 500, headers: noStoreJson }
    );
  }
}
