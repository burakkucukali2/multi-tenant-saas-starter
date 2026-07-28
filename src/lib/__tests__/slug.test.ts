import { generateSlug, generateWorkspaceSlug } from "../slug";

describe("generateSlug", () => {
  it("lowercases the name", () => {
    expect(generateSlug("Hello World")).toBe("hello-world");
  });

  it("trims leading and trailing spaces", () => {
    expect(generateSlug("  My Team  ")).toBe("my-team");
  });

  it("replaces spaces with hyphens", () => {
    expect(generateSlug("My Workspace Name")).toBe("my-workspace-name");
  });

  it("collapses multiple spaces into a single hyphen", () => {
    expect(generateSlug("hello   world")).toBe("hello-world");
  });

  it("removes non-alphanumeric characters except hyphens", () => {
    expect(generateSlug("Hello, World!")).toBe("hello-world");
    expect(generateSlug("café & bar")).toBe("caf--bar");
    expect(generateSlug("my_workspace")).toBe("myworkspace");
  });

  it("handles all-lowercase alphanumeric input without changes", () => {
    expect(generateSlug("hello-world")).toBe("hello-world");
    expect(generateSlug("abc123")).toBe("abc123");
  });

  it("handles empty string", () => {
    expect(generateSlug("")).toBe("");
  });

  it("handles name with only special characters", () => {
    expect(generateSlug("!@#$%")).toBe("");
  });
});

describe("generateWorkspaceSlug", () => {
  it("returns a slug starting with the base slug", () => {
    const slug = generateWorkspaceSlug("My Workspace");
    expect(slug).toMatch(/^my-workspace-/);
  });

  it("appends a 6-character suffix", () => {
    const slug = generateWorkspaceSlug("Test");
    const parts = slug.split("-");
    const suffix = parts[parts.length - 1];
    expect(suffix).toHaveLength(6);
  });

  it("generates unique slugs for the same name", () => {
    const slugs = new Set(Array.from({ length: 20 }, () => generateWorkspaceSlug("My Team")));
    expect(slugs.size).toBe(20);
  });

  it("returns a lowercase slug", () => {
    const slug = generateWorkspaceSlug("My Workspace");
    expect(slug).toBe(slug.toLowerCase());
  });

  it("handles names with special characters", () => {
    const slug = generateWorkspaceSlug("Hello, World!");
    expect(slug).toMatch(/^hello-world-/);
  });
});
