import { config } from "dotenv";
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { createClient } from "@supabase/supabase-js";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

const BOOTSTRAP_MIGRATION = resolve(
  process.cwd(),
  "supabase/migrations/20250610000100_super_admin_bootstrap.sql"
);

const AUDIT_FIX_MIGRATION = resolve(
  process.cwd(),
  "supabase/migrations/20250615000100_fix_super_admin_bootstrap_audit.sql"
);

function extractProjectRef(supabaseUrl: string): string | null {
  try {
    const host = new URL(supabaseUrl).hostname;
    const ref = host.split(".")[0];
    return ref.length > 0 ? ref : null;
  } catch {
    return null;
  }
}

function buildDatabaseUrl(projectRef: string, password: string): string {
  return `postgresql://postgres:${encodeURIComponent(password)}@db.${projectRef}.supabase.co:5432/postgres`;
}

function applySqlFile(dbUrl: string, filePath: string, label: string): void {
  if (!existsSync(filePath)) {
    throw new Error(`Migration file not found: ${filePath}`);
  }

  console.log(`Applying pending migration: ${label}`);
  execSync(`npx supabase db query --db-url "${dbUrl}" -f "${filePath}"`, {
    stdio: "inherit",
    cwd: process.cwd(),
  });
}

function probeAuditFixNeeded(dbUrl: string): boolean {
  const sql =
    "SELECT pg_get_functiondef(p.oid) AS definition " +
    "FROM pg_proc p " +
    "JOIN pg_namespace n ON n.oid = p.pronamespace " +
    "WHERE n.nspname = 'public' AND p.proname = 'bootstrap_super_admin' " +
    "LIMIT 1;";

  try {
    const output = execSync(`npx supabase db query --db-url "${dbUrl}" -q "${sql}"`, {
      encoding: "utf8",
      cwd: process.cwd(),
    });

    if (!output.includes("bootstrap_super_admin")) return true;
    return /admin_write_audit_log\s*\(\s*NULL\s*,/m.test(output);
  } catch {
    return true;
  }
}

async function probeBootstrapRpc(): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return false;

  const client = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error } = await client.rpc("bootstrap_super_admin", {
    p_user_id: "00000000-0000-0000-0000-000000000001",
    p_email: "migration-probe@local.invalid",
  });

  if (!error) return true;
  const message = error.message ?? "";
  return !message.includes("Could not find the function");
}

async function main(): Promise<void> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const dbPassword = process.env.SUPABASE_DB_PASSWORD;
  const hasRpc = await probeBootstrapRpc();

  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is required.");
  }

  if (!dbPassword) {
    if (!hasRpc) {
      console.warn(
        [
        "bootstrap_super_admin RPC is missing. Skipping auto-migration.",
        "Set SUPABASE_DB_PASSWORD and run: npm run db:apply-migrations",
        "Or apply supabase/migrations/20250610000100_super_admin_bootstrap.sql",
        "and supabase/migrations/20250615000100_fix_super_admin_bootstrap_audit.sql in SQL Editor.",
          "E2E seed will use legacy fallback if RPC is still missing.",
        ].join("\n")
      );
    }
    return;
  }

  const projectRef = extractProjectRef(supabaseUrl);
  if (!projectRef) {
    throw new Error("Could not extract project ref from NEXT_PUBLIC_SUPABASE_URL.");
  }

  const dbUrl = buildDatabaseUrl(projectRef, dbPassword);
  const needsBootstrap = !hasRpc;
  const needsAuditFix = probeAuditFixNeeded(dbUrl);

  if (!needsBootstrap && !needsAuditFix) {
    console.log("Super admin migrations already applied.");
    return;
  }

  if (needsBootstrap) {
    applySqlFile(dbUrl, BOOTSTRAP_MIGRATION, "super_admin_bootstrap");
    if (!(await probeBootstrapRpc())) {
      throw new Error("Migration applied but bootstrap_super_admin RPC is still missing.");
    }
  }

  if (needsAuditFix) {
    applySqlFile(dbUrl, AUDIT_FIX_MIGRATION, "fix_super_admin_bootstrap_audit");
    if (probeAuditFixNeeded(dbUrl)) {
      throw new Error("Audit fix migration applied but bootstrap_super_admin still passes NULL actor.");
    }
  }

  console.log("Super admin migrations applied successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
