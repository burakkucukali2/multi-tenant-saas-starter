import type { IDatabaseClient } from "@services/interfaces/database";
import {
  bootstrapSuperAdminRPC,
  getSuperAdminUserId,
  insertBootstrapAuditLog,
  insertSuperAdminRow,
} from "@lib/super-admin/bootstrap.repository";

describe("bootstrapSuperAdminRPC", () => {
  it("returns created when RPC succeeds", async () => {
    const supabase = {
      rpc: jest.fn().mockResolvedValue({ error: null }),
    } as unknown as IDatabaseClient;

    await expect(bootstrapSuperAdminRPC(supabase, "user-1", "admin@example.com")).resolves.toBe(
      "created"
    );
  });

  it("throws RPC failures", async () => {
    const supabase = {
      rpc: jest.fn().mockResolvedValue({
        error: { message: "FORBIDDEN: audit actor required" },
      }),
    } as unknown as IDatabaseClient;

    await expect(bootstrapSuperAdminRPC(supabase, "user-1", "admin@example.com")).rejects.toEqual(
      expect.objectContaining({ message: "FORBIDDEN: audit actor required" })
    );
  });
});

describe("getSuperAdminUserId", () => {
  it("returns the super admin user id", async () => {
    const supabase = {
      from: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            maybeSingle: jest.fn().mockResolvedValue({
              data: { user_id: "user-1" },
              error: null,
            }),
          }),
        }),
      }),
    } as unknown as IDatabaseClient;

    await expect(getSuperAdminUserId(supabase)).resolves.toBe("user-1");
  });
});

describe("insertSuperAdminRow", () => {
  it("inserts the super admin row", async () => {
    const insert = jest.fn().mockResolvedValue({ error: null });
    const supabase = {
      from: jest.fn().mockReturnValue({ insert }),
    } as unknown as IDatabaseClient;

    await insertSuperAdminRow(supabase, "user-1");

    expect(insert).toHaveBeenCalledWith({
      user_id: "user-1",
      role: "super_admin",
      accepted_at: expect.any(String),
    });
  });
});

describe("insertBootstrapAuditLog", () => {
  it("inserts the bootstrap audit log", async () => {
    const insert = jest.fn().mockResolvedValue({ error: null });
    const supabase = {
      from: jest.fn().mockReturnValue({ insert }),
    } as unknown as IDatabaseClient;

    await insertBootstrapAuditLog(supabase, "user-1", "admin@example.com");

    expect(insert).toHaveBeenCalledWith({
      admin_id: "user-1",
      action: "platform_admin.bootstrapped",
      target_type: "platform_admin",
      target_id: "user-1",
      target_label: "admin@example.com",
      reason: null,
      metadata: { email: "admin@example.com" },
    });
  });
});
