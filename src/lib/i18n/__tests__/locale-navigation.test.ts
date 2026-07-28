import {
  getPathnameWithoutLocale,
  isLocaleOnlyNavigation,
} from "@lib/i18n/locale";

describe("getPathnameWithoutLocale", () => {
  it("strips a leading locale segment", () => {
    expect(getPathnameWithoutLocale("/tr/profil")).toBe("/profil");
  });

  it("returns the path unchanged when no locale prefix is present", () => {
    expect(getPathnameWithoutLocale("/profile")).toBe("/profile");
  });
});

describe("isLocaleOnlyNavigation", () => {
  it("detects locale-only changes when the internal pathname is unchanged", () => {
    expect(
      isLocaleOnlyNavigation(
        { pathname: "/profile", pathnameWithoutLocale: "/profile" },
        { pathname: "/profile", pathnameWithoutLocale: "/tr/profil" }
      )
    ).toBe(true);
  });

  it("detects locale-only changes when the de-prefixed path is unchanged", () => {
    expect(
      isLocaleOnlyNavigation(
        { pathname: "/admin", pathnameWithoutLocale: "/admin" },
        { pathname: "/admin", pathnameWithoutLocale: "/admin" }
      )
    ).toBe(true);
  });

  it("returns false for real route changes", () => {
    expect(
      isLocaleOnlyNavigation(
        { pathname: "/profile", pathnameWithoutLocale: "/profile" },
        { pathname: "/workspaces", pathnameWithoutLocale: "/workspaces" }
      )
    ).toBe(false);
  });
});
