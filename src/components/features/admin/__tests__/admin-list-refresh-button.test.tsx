/** @jest-environment jsdom */

jest.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    const map: Record<string, string> = {
      ariaLabel: "Refresh list",
      refreshing: "Refreshing…",
    };
    return map[key] ?? key;
  },
}));

jest.mock("@/i18n/navigation", () => ({
  useRouter: jest.fn(),
}));

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { useRouter } from "@/i18n/navigation";

import { AdminListRefreshButton } from "../admin-list-refresh-button";

describe("AdminListRefreshButton", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      refresh: jest.fn(),
    });
  });

  it("calls router.refresh when clicked", async () => {
    const refresh = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ refresh });
    const user = userEvent.setup();
    render(<AdminListRefreshButton />);
    await user.click(screen.getByRole("button", { name: "Refresh list" }));
    await waitFor(() => {
      expect(refresh).toHaveBeenCalledTimes(1);
    });
  });
});
