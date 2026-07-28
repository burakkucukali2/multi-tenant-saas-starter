import { buildOnboardingSchema } from "../schema/onboarding.schema";

const ONBOARDING_VALIDATION_MESSAGES = {
  fullNameMin: "Full name must be at least 2 characters.",
  fullNameMax: "Full name must be 100 characters or fewer.",
  workspaceNameMin: "Workspace name must be at least 2 characters.",
  workspaceNameMax: "Workspace name must be 100 characters or fewer.",
};

const onboardingSchema = buildOnboardingSchema(ONBOARDING_VALIDATION_MESSAGES);

describe("buildOnboardingSchema", () => {
  it("accepts valid full_name and workspace_name", () => {
    const result = onboardingSchema.safeParse({ full_name: "Alice", workspace_name: "My Team" });
    expect(result.success).toBe(true);
  });

  it("accepts names at minimum length of 2", () => {
    const result = onboardingSchema.safeParse({ full_name: "Al", workspace_name: "WS" });
    expect(result.success).toBe(true);
  });

  it("accepts names at maximum length of 100", () => {
    const name100 = "a".repeat(100);
    const result = onboardingSchema.safeParse({ full_name: name100, workspace_name: name100 });
    expect(result.success).toBe(true);
  });

  it("rejects full_name shorter than 2 characters", () => {
    const result = onboardingSchema.safeParse({ full_name: "A", workspace_name: "My Team" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(ONBOARDING_VALIDATION_MESSAGES.fullNameMin);
    }
  });

  it("rejects full_name longer than 100 characters", () => {
    const result = onboardingSchema.safeParse({
      full_name: "a".repeat(101),
      workspace_name: "My Team",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(ONBOARDING_VALIDATION_MESSAGES.fullNameMax);
    }
  });

  it("rejects workspace_name shorter than 2 characters", () => {
    const result = onboardingSchema.safeParse({ full_name: "Alice", workspace_name: "X" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        ONBOARDING_VALIDATION_MESSAGES.workspaceNameMin
      );
    }
  });

  it("rejects workspace_name longer than 100 characters", () => {
    const result = onboardingSchema.safeParse({
      full_name: "Alice",
      workspace_name: "a".repeat(101),
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        ONBOARDING_VALIDATION_MESSAGES.workspaceNameMax
      );
    }
  });

  it("rejects empty strings", () => {
    const result = onboardingSchema.safeParse({ full_name: "", workspace_name: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing fields", () => {
    const result = onboardingSchema.safeParse({});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toHaveLength(2);
    }
  });

  it("rejects non-string types", () => {
    const result = onboardingSchema.safeParse({ full_name: 123, workspace_name: true });
    expect(result.success).toBe(false);
  });
});
