import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const FIX_MIGRATION = resolve(
  process.cwd(),
  "supabase/migrations/20250615000100_fix_super_admin_bootstrap_audit.sql"
);

describe("super admin bootstrap audit migration", () => {
  it("records the bootstrapped user as the audit actor", () => {
    const sql = readFileSync(FIX_MIGRATION, "utf8");

    expect(sql).toMatch(/admin_write_audit_log\s*\(\s*p_user_id/m);
    expect(sql).not.toMatch(/admin_write_audit_log\s*\(\s*NULL\s*,/m);
  });
});
