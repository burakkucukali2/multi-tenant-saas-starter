export function parseRpcUserId(data: unknown): string {
  if (typeof data === "string" && data.length > 0) return data;
  throw new Error("INVALID_USER_ID");
}
