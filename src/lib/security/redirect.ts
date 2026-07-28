export function isSafeRedirectPath(path: string): boolean {
  if (!path.startsWith("/") || path.startsWith("//")) {
    return false;
  }

  if (path.includes("\\") || path.includes(":")) {
    return false;
  }

  try {
    const resolved = new URL(path, "http://localhost");
    return resolved.origin === "http://localhost" && resolved.pathname === path.split("?")[0];
  } catch {
    return false;
  }
}
