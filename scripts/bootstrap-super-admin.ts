import { config } from "dotenv";
import { resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function createAdminClient() {
  return createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function findUserIdByEmail(
  supabase: ReturnType<typeof createAdminClient>,
  email: string
): Promise<string | null> {
  const normalized = normalizeEmail(email);
  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", normalized)
    .maybeSingle();
  if (profile?.id) return profile.id;

  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    const match = data.users.find((user) => normalizeEmail(user.email ?? "") === normalized);
    if (match) return match.id;

    if (data.users.length < perPage) break;
    page += 1;
  }

  return null;
}

async function main(): Promise<void> {
  const rawEmail = process.env.SUPER_ADMIN_EMAIL;
  if (!rawEmail?.trim()) {
    console.error("SUPER_ADMIN_EMAIL is not set.");
    process.exit(1);
  }

  const email = normalizeEmail(rawEmail);
  const supabase = createAdminClient();
  const userId = await findUserIdByEmail(supabase, email);

  if (!userId) {
    console.error(
      `No user found for SUPER_ADMIN_EMAIL (${email}). Sign up first, then re-run bootstrap.`
    );
    process.exit(1);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) {
    const { error: upsertError } = await supabase
      .from("profiles")
      .upsert({ id: userId, email });
    if (upsertError) throw upsertError;
  }

  const { error } = await supabase.rpc("bootstrap_super_admin", {
    p_user_id: userId,
    p_email: email,
  });

  if (error) {
    const message = error.message ?? String(error);
    if (message.includes("SUPER_ADMIN_ALREADY_BOOTSTRAPPED")) {
      const { data: existing } = await supabase
        .from("platform_admins")
        .select("user_id")
        .eq("role", "super_admin")
        .maybeSingle();

      if (existing?.user_id === userId) {
        console.log(JSON.stringify({ ok: true, status: "already_bootstrapped", email, userId }));
        return;
      }

      console.error("Super admin seat is bound to a different user.");
      process.exit(3);
    }

    if (message.includes("SUPER_ADMIN_CANNOT_HAVE_MEMBERSHIPS")) {
      console.error("User has workspace memberships. Remove them before bootstrap.");
      process.exit(2);
    }

    throw error;
  }

  console.log(JSON.stringify({ ok: true, status: "bootstrapped", email, userId }));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
