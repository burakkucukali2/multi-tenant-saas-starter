"use client";

import { SECURE_COOKIE_OPTIONS } from "@lib/security/cookies";
import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export function getBrowserSupabaseClient() {
  if (!browserClient) {
    browserClient = createBrowserClient(supabaseUrl, supabaseKey, {
      cookieOptions: SECURE_COOKIE_OPTIONS,
    });
  }
  return browserClient;
}
