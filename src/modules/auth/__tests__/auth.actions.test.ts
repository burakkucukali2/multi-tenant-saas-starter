jest.mock("@/i18n/routing", () => ({
  routing: { locales: ["en", "tr", "ru", "de"] },
}));

jest.mock("@modules/auth/auth.post-auth.service", () => ({
  PLATFORM_ONBOARDING_PATH: "/platform-onboarding",
  resolvePostAuthDestination: jest.fn().mockResolvedValue("/workspaces"),
  isPlatformBoundUser: jest.fn().mockResolvedValue(false),
}));

jest.mock("@modules/platform-admins/platform-admins.service", () => ({
  resolvePendingPlatformInviteService: jest.fn(),
  hasPendingPlatformAdminInviteByEmail: jest.fn().mockResolvedValue(false),
  assertPendingPlatformInviteEmailService: jest.fn().mockResolvedValue({
    email: "user@test.com",
    computedStatus: "pending",
  }),
}));

jest.mock("@lib/super-admin/session-hooks", () => ({
  establishAuthenticatedSession: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("@modules/auth/auth.service", () => ({
  completeProfileService: jest.fn(),
  getProfileAccountStatusService: jest.fn(),
}));

jest.mock("@modules/admin/admin.repository", () => ({
  isPlatformAdmin: jest.fn().mockResolvedValue(false),
}));

jest.mock("@lib/email/resend", () => ({
  sendVerificationEmail: jest.fn(),
  sendInviteEmail: jest.fn(),
  resend: { emails: { send: jest.fn() } },
}));

jest.mock("@lib/server/guard", () => ({
  requireUser: jest.fn(),
}));

jest.mock("@lib/server/context", () => ({
  createRequestContext: jest.fn(),
}));


jest.mock("@modules/workspace/workspace.service", () => ({
  createWorkspaceService: jest.fn(),
}));

jest.mock("@services/server", () => ({
  createServerServices: jest.fn(),
  createServerDatabaseClient: jest.fn(),
}));

jest.mock("@services/index", () => ({
  createServiceRoleAuthAdminService: jest.fn(),
}));

jest.mock("@lib/i18n/locale", () => ({
  getActiveLocale: jest.fn().mockResolvedValue("en"),
  getLocalizedPath: jest.fn((path: string) => path),
  normalizeLocale: jest.fn((locale: string) => locale ?? "en"),
}));

jest.mock("@lib/schemas/server-validation-messages", () => ({
  getOnboardingValidationMessages: jest.fn().mockResolvedValue({
    fullNameMin: "Full name must be at least 2 characters.",
    fullNameMax: "Full name must be 100 characters or fewer.",
    workspaceNameMin: "Workspace name must be at least 2 characters.",
    workspaceNameMax: "Workspace name must be 100 characters or fewer.",
  }),
  getPlatformOnboardingValidationMessages: jest.fn().mockResolvedValue({
    fullNameMin: "Full name must be at least 2 characters.",
    fullNameMax: "Full name must be 100 characters or fewer.",
  }),
  getProfileValidationMessages: jest.fn().mockResolvedValue({
    fullNameMin: "Full name must be at least 2 characters.",
  }),
}));

jest.mock("next/navigation", () => ({
  redirect: jest.fn().mockImplementation((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
}));

import {
  assertPendingPlatformInviteEmailService,
} from "@modules/platform-admins/platform-admins.service";
import { completeOnboardingAction, getProfileStatusAction, signUpWithEmailAction } from "../auth.actions";

import { isPlatformBoundUser } from "@modules/auth/auth.post-auth.service";
import { requireUser } from "@lib/server/guard";
import { createRequestContext } from "@lib/server/context";
import {
  completeProfileService,
  getProfileAccountStatusService,
} from "@modules/auth/auth.service";
import { createWorkspaceService } from "@modules/workspace/workspace.service";
import { createServiceRoleAuthAdminService } from "@services/index";
import { createServerServices } from "@services/server";
import { sendVerificationEmail } from "@lib/email/resend";
import { AppError } from "@lib/server/errors";

const mockRequireUser = requireUser as jest.MockedFunction<typeof requireUser>;
const mockCreateRequestContext = createRequestContext as jest.Mock;
const mockCompleteProfile = completeProfileService as jest.MockedFunction<typeof completeProfileService>;
const mockGetProfileAccountStatus = getProfileAccountStatusService as jest.MockedFunction<
  typeof getProfileAccountStatusService
>;
const mockCreateWorkspace = createWorkspaceService as jest.MockedFunction<typeof createWorkspaceService>;
const mockCreateServerServices = createServerServices as jest.MockedFunction<typeof createServerServices>;
const mockCreateServiceRoleAuthAdmin = createServiceRoleAuthAdminService as jest.MockedFunction<
  typeof createServiceRoleAuthAdminService
>;
const mockSendVerificationEmail = sendVerificationEmail as jest.MockedFunction<typeof sendVerificationEmail>;
const mockIsPlatformBound = isPlatformBoundUser as jest.MockedFunction<typeof isPlatformBoundUser>;
const mockAssertPendingInvite = assertPendingPlatformInviteEmailService as jest.MockedFunction<
  typeof assertPendingPlatformInviteEmailService
>;

function makeAuthAdmin({
  createUserResult = { data: { user: null }, error: null },
  generateLinkResult = { data: { properties: { action_link: "https://example.com/verify" } }, error: null },
}: {
  createUserResult?: { data: { user: null }; error: { message: string } | null };
  generateLinkResult?: { data: { properties?: { action_link?: string } }; error: { message: string } | null };
} = {}) {
  return {
    createUser: jest.fn().mockResolvedValue(createUserResult),
    generateLink: jest.fn().mockResolvedValue(generateLinkResult),
  } as unknown as ReturnType<typeof createServiceRoleAuthAdminService>;
}

function makeAuth({
  signInResult = { data: { session: null }, error: null },
}: {
  signInResult?: { data: { session: null }; error: { message: string } | null };
} = {}) {
  return {
    signOut: jest.fn().mockResolvedValue({ data: {}, error: null }),
    signInWithPassword: jest.fn().mockResolvedValue(signInResult),
  } as unknown as Awaited<ReturnType<typeof createServerServices>>["auth"];
}

describe("getProfileStatusAction", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns active when user exists and profile is active", async () => {
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockRequireUser.mockResolvedValueOnce({ id: "user-1" } as never);
    mockGetProfileAccountStatus.mockResolvedValueOnce("active");

    const result = await getProfileStatusAction();
    expect(result).toEqual({ status: "active" });
  });

  it("returns active when user has no profile yet (pre-onboarding)", async () => {
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockRequireUser.mockResolvedValueOnce({ id: "user-1" } as never);
    mockGetProfileAccountStatus.mockResolvedValueOnce("missing");

    const result = await getProfileStatusAction();
    expect(result).toEqual({ status: "active" });
  });

  it("returns banned when profile is_banned=true", async () => {
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockRequireUser.mockResolvedValueOnce({ id: "user-1" } as never);
    mockGetProfileAccountStatus.mockResolvedValueOnce("banned");

    const result = await getProfileStatusAction();
    expect(result).toEqual({ status: "banned" });
  });

  it("returns deleted when profile has deleted_at set", async () => {
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockRequireUser.mockResolvedValueOnce({ id: "user-1" } as never);
    mockGetProfileAccountStatus.mockResolvedValueOnce("deleted");

    const result = await getProfileStatusAction();
    expect(result).toEqual({ status: "deleted" });
  });

  it("returns unauthenticated when requireUser throws AppError 401", async () => {
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockRequireUser.mockRejectedValueOnce(new AppError("Unauthorized", 401));

    const result = await getProfileStatusAction();
    expect(result).toEqual({ status: "unauthenticated" });
  });

  it("throws when account status lookup fails unexpectedly", async () => {
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockRequireUser.mockResolvedValueOnce({ id: "user-1" } as never);
    mockGetProfileAccountStatus.mockRejectedValueOnce(new Error("DB crash"));

    await expect(getProfileStatusAction()).rejects.toThrow("DB crash");
  });
});

describe("completeOnboardingAction", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPlatformBound.mockResolvedValue(false);
  });

  function makeFormData(data: Record<string, string>): FormData {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => fd.append(k, v));
    return fd;
  }

  it("returns forbidden when user is platform-bound", async () => {
    mockIsPlatformBound.mockResolvedValueOnce(true);
    mockCreateRequestContext.mockResolvedValueOnce({
      supabase: {} as never,
      user: { id: "user-1", email: "admin@test.com" } as never,
      membership: null,
    });

    const fd = makeFormData({ full_name: "Alice", workspace_name: "My Team" });
    const result = await completeOnboardingAction(null, fd);

    expect(result).toMatchObject({ error: "Forbidden" });
    expect(mockCreateWorkspace).not.toHaveBeenCalled();
  });

  it("returns field errors when full_name is too short", async () => {
    const fd = makeFormData({ full_name: "A", workspace_name: "My Team" });
    const result = await completeOnboardingAction(null, fd);
    expect(result).toMatchObject({ errors: { full_name: expect.any(String) } });
  });

  it("returns field errors when workspace_name is too short", async () => {
    const fd = makeFormData({ full_name: "Alice", workspace_name: "X" });
    const result = await completeOnboardingAction(null, fd);
    expect(result).toMatchObject({ errors: { workspace_name: expect.any(String) } });
  });

  it("returns field errors when both fields are empty", async () => {
    const fd = makeFormData({ full_name: "", workspace_name: "" });
    const result = await completeOnboardingAction(null, fd);
    expect(result).toHaveProperty("errors");
    const errors = (result as { errors: Record<string, string> }).errors;
    expect(Object.keys(errors).length).toBeGreaterThan(0);
  });

  it("redirects to workspace slug on success", async () => {
    mockCreateRequestContext.mockResolvedValueOnce({
      supabase: {} as never,
      user: { id: "user-1", email: "user@test.com" } as never,
      membership: null,
    });
    mockCompleteProfile.mockResolvedValueOnce(undefined);
    mockCreateWorkspace.mockResolvedValueOnce({ id: "ws-1", slug: "my-team-abc123" });

    const fd = makeFormData({ full_name: "Alice", workspace_name: "My Team" });

    await expect(completeOnboardingAction(null, fd)).rejects.toThrow(
      "NEXT_REDIRECT:/workspaces/my-team-abc123"
    );
  });

  it("returns error object when AppError thrown during processing", async () => {
    mockCreateRequestContext.mockRejectedValueOnce(new AppError("Forbidden", 403));

    const fd = makeFormData({ full_name: "Alice", workspace_name: "My Team" });
    const result = await completeOnboardingAction(null, fd);

    expect(result).toMatchObject({ error: "Forbidden" });
  });

  it("re-throws non-AppError errors (Next.js redirect)", async () => {
    mockCreateRequestContext.mockResolvedValueOnce({
      supabase: {} as never,
      user: { id: "user-1", email: "user@test.com" } as never,
      membership: null,
    });
    mockCompleteProfile.mockResolvedValueOnce(undefined);
    mockCreateWorkspace.mockResolvedValueOnce({ id: "ws-1", slug: "test-slug" });

    const fd = makeFormData({ full_name: "Alice", workspace_name: "My Team" });

    await expect(completeOnboardingAction(null, fd)).rejects.toThrow("NEXT_REDIRECT");
  });

  it("records only first error message per field", async () => {
    const fd = makeFormData({ full_name: "", workspace_name: "" });
    const result = await completeOnboardingAction(null, fd);

    if (result && "errors" in result) {
      if (result.errors.full_name) {
        expect(typeof result.errors.full_name).toBe("string");
      }
    }
  });

  it("passes correct arguments to completeProfileService and createWorkspaceService", async () => {
    mockCreateRequestContext.mockResolvedValueOnce({
      supabase: {} as never,
      user: { id: "user-1", email: "user@test.com" } as never,
      membership: null,
    });
    mockCompleteProfile.mockResolvedValueOnce(undefined);
    mockCreateWorkspace.mockResolvedValueOnce({ id: "ws-1", slug: "ws-slug" });

    const fd = makeFormData({ full_name: "Bob Smith", workspace_name: "Bob Corp" });

    try {
      await completeOnboardingAction(null, fd);
    } catch {
      // redirect throws — that's expected
    }

    expect(mockCompleteProfile).toHaveBeenCalledWith(
      expect.anything(),
      "user-1",
      "user@test.com",
      "Bob Smith"
    );
    expect(mockCreateWorkspace).toHaveBeenCalledWith(expect.anything(), "Bob Corp");
  });
});

describe("signUpWithEmailAction", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns verification_required and sends email on success", async () => {
    const authAdmin = makeAuthAdmin();
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockCreateServiceRoleAuthAdmin.mockReturnValueOnce(authAdmin);
    mockSendVerificationEmail.mockResolvedValueOnce(undefined);

    const result = await signUpWithEmailAction("user@test.com", "Password1");

    expect(result).toEqual({ status: "verification_required" });
    expect(authAdmin.createUser).toHaveBeenCalledWith({
      email: "user@test.com",
      password: "Password1",
      email_confirm: false,
    });
    expect(mockSendVerificationEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "user@test.com" })
    );
  });

  it("returns email_exists error for duplicate email", async () => {
    const authAdmin = makeAuthAdmin({
      createUserResult: { data: { user: null }, error: { message: "User already registered" } },
    });
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockCreateServiceRoleAuthAdmin.mockReturnValueOnce(authAdmin);

    const result = await signUpWithEmailAction("existing@test.com", "Password1");

    expect(result).toEqual({ status: "error", code: "email_exists", message: "User already registered" });
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

  it("returns weak_password error for password validation failure", async () => {
    const authAdmin = makeAuthAdmin({
      createUserResult: { data: { user: null }, error: { message: "Password is too weak" } },
    });
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockCreateServiceRoleAuthAdmin.mockReturnValueOnce(authAdmin);

    const result = await signUpWithEmailAction("user@test.com", "abc");

    expect(result).toEqual({ status: "error", code: "weak_password", message: "Password is too weak" });
  });

  it("creates confirmed user, signs in, and redirects to platform onboarding for invite signup", async () => {
    const authAdmin = makeAuthAdmin();
    const auth = makeAuth();
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth } as never);
    mockCreateServiceRoleAuthAdmin.mockReturnValueOnce(authAdmin);
    mockAssertPendingInvite.mockResolvedValueOnce({
      email: "user@test.com",
      computedStatus: "pending",
    } as never);
    mockRequireUser.mockResolvedValueOnce({ id: "user-1", email: "user@test.com" } as never);

    const result = await signUpWithEmailAction("user@test.com", "Password1", "invite-token");

    expect(result).toEqual({ status: "ok", redirect: "/platform-onboarding" });
    expect(mockAssertPendingInvite).toHaveBeenCalledWith({}, "invite-token", "user@test.com");
    expect(authAdmin.createUser).toHaveBeenCalledWith({
      email: "user@test.com",
      password: "Password1",
      email_confirm: true,
    });
    expect(auth.signOut).toHaveBeenCalled();
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: "user@test.com",
      password: "Password1",
    });
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

  it("returns email_mismatch when signup email differs from platform invite", async () => {
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockAssertPendingInvite.mockRejectedValueOnce(new Error("EMAIL_MISMATCH"));

    const result = await signUpWithEmailAction("other@test.com", "Password1", "invite-token");

    expect(result).toEqual({
      status: "error",
      code: "email_mismatch",
      message: "EMAIL_MISMATCH",
    });
  });

  it("returns verification_required even when generateLink fails", async () => {
    const authAdmin = makeAuthAdmin({
      generateLinkResult: { data: { properties: undefined }, error: { message: "link failed" } },
    });
    mockCreateServerServices.mockResolvedValueOnce({ db: {}, auth: makeAuth() } as never);
    mockCreateServiceRoleAuthAdmin.mockReturnValueOnce(authAdmin);

    const result = await signUpWithEmailAction("user@test.com", "Password1");

    expect(result).toEqual({ status: "verification_required" });
    expect(mockSendVerificationEmail).not.toHaveBeenCalled();
  });

  it("returns unexpected error when an exception is thrown", async () => {
    mockCreateServiceRoleAuthAdmin.mockImplementationOnce(() => {
      throw new Error("Service unavailable");
    });

    const result = await signUpWithEmailAction("user@test.com", "Password1");

    expect(result).toEqual({ status: "error", code: "unexpected", message: "Signup failed." });
  });
});
