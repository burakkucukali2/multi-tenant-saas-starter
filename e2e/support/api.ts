import type { Page } from "@playwright/test";

function resolveApiUrl(path: string): string {
  if (path.startsWith("http")) return path;
  const base = process.env.REGRESSION_BASE_URL ?? "http://localhost:3000";
  return new URL(path, base).toString();
}

async function ensureSameOrigin(page: Page): Promise<void> {
  const base = process.env.REGRESSION_BASE_URL ?? "http://localhost:3000";
  const current = page.url();
  if (current === "about:blank" || !current.startsWith(base)) {
    await page.goto("/workspaces");
  }
}

export async function apiFetch<T>(
  page: Page,
  path: string,
  init?: RequestInit
): Promise<{ status: number; body: T }> {
  await ensureSameOrigin(page);
  const fetchPath = resolveApiUrl(path);

  return page.evaluate(
    async ({ url, fetchInit }) => {
      const response = await fetch(url, fetchInit);
      const contentType = response.headers.get("content-type") ?? "";
      const body = contentType.includes("application/json")
        ? await response.json()
        : await response.text();
      return { status: response.status, body };
    },
    { url: fetchPath, fetchInit: init ?? {} }
  );
}
