import {
  completeProfileService,
  ensureAuthProfileService,
  getProfileAccountStatusService,
  getSessionPlatformAdminBootstrap,
} from "../auth.service";

jest.mock("../auth.repository", () => ({
  upsertProfile: jest.fn(),
  getProfileById: jest.fn(),
  getProfileAccountStatus: jest.fn(),
}));

jest.mock("@modules/admin/admin.repository", () => ({
  isPlatformAdmin: jest.fn(),
}));

import { isPlatformAdmin } from "@modules/admin/admin.repository";
import type { IDatabaseClient } from "@services/interfaces/database";

import { getProfileAccountStatus, getProfileById, upsertProfile } from "../auth.repository";

const mockUpsert = upsertProfile as jest.MockedFunction<typeof upsertProfile>;
const mockGetById = getProfileById as jest.MockedFunction<typeof getProfileById>;
const mockGetAccountStatus = getProfileAccountStatus as jest.MockedFunction<
  typeof getProfileAccountStatus
>;
const mockIsPlatformAdmin = isPlatformAdmin as jest.MockedFunction<typeof isPlatformAdmin>;

const mockSupabase = {} as Parameters<typeof completeProfileService>[0];

describe("completeProfileService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("calls upsertProfile with correct arguments", async () => {
    mockUpsert.mockResolvedValueOnce(undefined);
    await completeProfileService(mockSupabase, "user-1", "user@test.com", "Alice");
    expect(mockUpsert).toHaveBeenCalledWith(mockSupabase, {
      id: "user-1",
      email: "user@test.com",
      full_name: "Alice",
    });
  });

  it("propagates error from upsertProfile", async () => {
    mockUpsert.mockRejectedValueOnce(new Error("DB error"));
    await expect(
      completeProfileService(mockSupabase, "user-1", "user@test.com", "Alice")
    ).rejects.toThrow("DB error");
  });
});

describe("getProfileAccountStatusService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns missing when profile row is absent", async () => {
    mockGetAccountStatus.mockResolvedValueOnce(null);
    await expect(getProfileAccountStatusService(mockSupabase, "user-1")).resolves.toBe("missing");
  });

  it("returns banned and deleted states", async () => {
    mockGetAccountStatus.mockResolvedValueOnce({ is_banned: true, deleted_at: null } as never);
    await expect(getProfileAccountStatusService(mockSupabase, "user-1")).resolves.toBe("banned");

    mockGetAccountStatus.mockResolvedValueOnce({
      is_banned: false,
      deleted_at: "2024-01-01",
    } as never);
    await expect(getProfileAccountStatusService(mockSupabase, "user-1")).resolves.toBe("deleted");
  });
});

describe("ensureAuthProfileService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("creates profile when missing", async () => {
    mockGetById.mockResolvedValueOnce(null);
    mockUpsert.mockResolvedValueOnce(undefined);
    await ensureAuthProfileService(mockSupabase, "user-1", "User@Test.com");
    expect(mockUpsert).toHaveBeenCalledWith(mockSupabase, {
      id: "user-1",
      email: "user@test.com",
    });
  });

  it("skips upsert when profile exists", async () => {
    mockGetById.mockResolvedValueOnce({ id: "user-1", email: "user@test.com" } as never);
    await ensureAuthProfileService(mockSupabase, "user-1", "user@test.com");
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it("skips bootstrap when email is missing", async () => {
    await ensureAuthProfileService(mockSupabase, "user-1", undefined);
    expect(mockGetById).not.toHaveBeenCalled();
    expect(mockUpsert).not.toHaveBeenCalled();
  });
});

describe("getSessionPlatformAdminBootstrap", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns unauthenticated shape when getUser errors", async () => {
    const auth = {
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: { message: "fail" } }),
    } as unknown as Parameters<typeof getSessionPlatformAdminBootstrap>[0];
    const db = {} as IDatabaseClient;
    const result = await getSessionPlatformAdminBootstrap(auth, db);
    expect(result).toEqual({ user: null });
    expect(mockIsPlatformAdmin).not.toHaveBeenCalled();
  });

  it("returns unauthenticated shape when user is null", async () => {
    const auth = {
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
    } as unknown as Parameters<typeof getSessionPlatformAdminBootstrap>[0];
    const db = {} as IDatabaseClient;
    const result = await getSessionPlatformAdminBootstrap(auth, db);
    expect(result).toEqual({ user: null });
    expect(mockIsPlatformAdmin).not.toHaveBeenCalled();
  });

  it("returns user id and platform admin flag from repository", async () => {
    mockIsPlatformAdmin.mockResolvedValueOnce(true);
    const auth = {
      getUser: jest.fn().mockResolvedValue({
        data: { user: { id: "user-1" } },
        error: null,
      }),
    } as unknown as Parameters<typeof getSessionPlatformAdminBootstrap>[0];
    const db = {} as IDatabaseClient;
    const result = await getSessionPlatformAdminBootstrap(auth, db);
    expect(result).toEqual({
      user: {
        id: "user-1",
        email: undefined,
        full_name: undefined,
        is_platform_admin: true,
      },
    });
    expect(mockIsPlatformAdmin).toHaveBeenCalledWith(db, "user-1");
  });

  it("propagates error from isPlatformAdmin", async () => {
    mockIsPlatformAdmin.mockRejectedValueOnce(new Error("rls"));
    const auth = {
      getUser: jest.fn().mockResolvedValue({
        data: { user: { id: "user-1" } },
        error: null,
      }),
    } as unknown as Parameters<typeof getSessionPlatformAdminBootstrap>[0];
    const db = {} as IDatabaseClient;
    await expect(getSessionPlatformAdminBootstrap(auth, db)).rejects.toThrow("rls");
  });
});
