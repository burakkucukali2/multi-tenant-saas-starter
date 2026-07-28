/** @jest-environment jsdom */

jest.mock("@/i18n/navigation", () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(() => "/workspaces/acme"),
}));

import { renderHook, act } from "@testing-library/react";

import { useRouter } from "@/i18n/navigation";

import {
  isModifiedNavClick,
  useSidebarNavPush,
  type NavHref,
} from "../use-sidebar-nav-push";

describe("isModifiedNavClick", () => {
  it("returns true for ctrl-click", () => {
    expect(
      isModifiedNavClick({ ctrlKey: true, metaKey: false, shiftKey: false, altKey: false, button: 0 } as never)
    ).toBe(true);
  });

  it("returns true for middle-click", () => {
    expect(
      isModifiedNavClick({ ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, button: 1 } as never)
    ).toBe(true);
  });

  it("returns false for unmodified left-click", () => {
    expect(
      isModifiedNavClick({ ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, button: 0 } as never)
    ).toBe(false);
  });
});

describe("useSidebarNavPush", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
    });
  });

  it("exposes isNavigationPending false initially", () => {
    const { result } = renderHook(() => useSidebarNavPush());
    expect(result.current.isNavigationPending).toBe(false);
  });

  it("calls router.push with the typed href when navigating to an inactive route", () => {
    const push = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push });
    const { result } = renderHook(() => useSidebarNavPush());

    const typedHref = {
      pathname: "/workspaces/[slug]",
      params: { slug: "acme" },
    } as NavHref;
    act(() => {
      result.current.navigateTo("/workspaces/acme", typedHref, false);
    });

    expect(push).toHaveBeenCalledWith(typedHref);
  });

  it("does not call router.push when the route is already active", () => {
    const push = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push });
    const { result } = renderHook(() => useSidebarNavPush());

    act(() => {
      result.current.navigateTo("/workspaces/acme", "/workspaces/acme" as NavHref, true);
    });

    expect(push).not.toHaveBeenCalled();
  });

  it("sets pending state from getLinkClickHandler on a normal left-click without blocking Link", () => {
    const push = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push });
    const { result } = renderHook(() => useSidebarNavPush());
    const typedHref = {
      pathname: "/workspaces/[slug]",
      params: { slug: "acme" },
    } as NavHref;
    const preventDefault = jest.fn();
    const handler = result.current.getLinkClickHandler("/workspaces/acme", typedHref, false);

    act(() => {
      handler({
        preventDefault,
        ctrlKey: false,
        metaKey: false,
        shiftKey: false,
        altKey: false,
        button: 0,
      } as never);
    });

    expect(preventDefault).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(result.current.isNavigatingTo("/workspaces/acme")).toBe(true);
  });

  it("does not call router.push from getLinkClickHandler on modified clicks", () => {
    const push = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push });
    const { result } = renderHook(() => useSidebarNavPush());
    const handler = result.current.getLinkClickHandler(
      "/workspaces/acme",
      "/workspaces/acme" as NavHref,
      false
    );

    act(() => {
      handler({
        preventDefault: jest.fn(),
        ctrlKey: true,
        metaKey: false,
        shiftKey: false,
        altKey: false,
        button: 0,
      } as never);
    });

    expect(push).not.toHaveBeenCalled();
  });
});
