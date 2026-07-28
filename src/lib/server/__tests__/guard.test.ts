import { requireActiveProfile, requirePermission, requireUser } from "../guard";

describe("requireUser", () => {
  it("returns user when authenticated", async () => {
    const user = { id: "user-1", email: "a@b.com" };
    const auth = {
      getUser: jest.fn().mockResolvedValue({ data: { user }, error: null }),
    } as unknown as Parameters<typeof requireUser>[0];

    const result = await requireUser(auth);
    expect(result).toBe(user);
  });

  it("throws with status 401 when no user", async () => {
    const auth = {
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
    } as unknown as Parameters<typeof requireUser>[0];

    let err: unknown;
    try {
      await requireUser(auth);
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(Error);
    expect((err as { status?: number }).status).toBe(401);
    expect((err as Error).message).toBe("Unauthorized");
  });

  it("clears stale session and throws 401 for invalid refresh token", async () => {
    const signOut = jest.fn().mockResolvedValue({ data: {}, error: null });
    const auth = {
      getUser: jest.fn().mockResolvedValue({
        data: { user: null },
        error: { code: "refresh_token_not_found", message: "Refresh Token Not Found" },
      }),
      signOut,
    } as unknown as Parameters<typeof requireUser>[0];

    await expect(requireUser(auth)).rejects.toMatchObject({
      message: "Unauthorized",
      status: 401,
    });
    expect(signOut).toHaveBeenCalled();
  });
});

describe("requireActiveProfile", () => {
  const userId = "user-1";

  function makeProfileDb(profileData: unknown, dbError: unknown = null) {
    const maybeSingle = jest.fn().mockResolvedValue({ data: profileData, error: dbError });
    const eq = jest.fn().mockReturnValue({ maybeSingle });
    const select = jest.fn().mockReturnValue({ eq });
    const from = jest.fn().mockReturnValue({ select });
    return { from } as unknown as Parameters<typeof requireActiveProfile>[0];
  }

  it("returns without throwing for an active profile", async () => {
    const db = makeProfileDb({ is_banned: false, deleted_at: null });
    await expect(requireActiveProfile(db, userId)).resolves.toBeUndefined();
  });

  it("returns without throwing when profile does not exist (pre-onboarding)", async () => {
    const db = makeProfileDb(null);
    await expect(requireActiveProfile(db, userId)).resolves.toBeUndefined();
  });

  it("throws with status 403 and ACCOUNT_DELETED message when deleted_at is set", async () => {
    const db = makeProfileDb({ is_banned: false, deleted_at: "2024-01-01T00:00:00Z" });
    let err: unknown;
    try {
      await requireActiveProfile(db, userId);
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toBe("Account deleted");
    expect((err as { status?: number }).status).toBe(403);
  });

  it("throws with status 403 and ACCOUNT_BANNED message when is_banned is true", async () => {
    const db = makeProfileDb({ is_banned: true, deleted_at: null });
    let err: unknown;
    try {
      await requireActiveProfile(db, userId);
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toBe("Account banned");
    expect((err as { status?: number }).status).toBe(403);
  });

  it("throws database error when query fails", async () => {
    const dbError = new Error("DB connection failed");
    const db = makeProfileDb(null, dbError);
    await expect(requireActiveProfile(db, userId)).rejects.toThrow("DB connection failed");
  });
});

describe("requirePermission (server guard)", () => {
  it("does not throw for valid role+permission combo", () => {
    expect(() => requirePermission("owner", "workspace:delete")).not.toThrow();
    expect(() => requirePermission("admin", "member:invite")).not.toThrow();
  });

  it("throws with status 403 when member lacks permission", () => {
    let err: unknown;
    try {
      requirePermission("member", "workspace:delete");
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(Error);
    expect((err as { status?: number }).status).toBe(403);
    expect((err as Error).message).toBe("Forbidden");
  });

  it("throws with status 403 when admin attempts workspace:delete", () => {
    let err: unknown;
    try {
      requirePermission("admin", "workspace:delete");
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(Error);
    expect((err as { status?: number }).status).toBe(403);
  });

  it("throws with status 403 when member attempts member:invite", () => {
    let err: unknown;
    try {
      requirePermission("member", "member:invite");
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(Error);
    expect((err as { status?: number }).status).toBe(403);
  });
});
