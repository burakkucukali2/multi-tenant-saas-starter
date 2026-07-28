export type LoginConfirmationNotice = { type: "success" } | { type: "error" };

const EMAIL_CONFIRMATION_TYPES = new Set(["signup", "magiclink"]);

function mergeAuthCallbackParams(search: string, hash: string): URLSearchParams {
  const merged = new URLSearchParams(search);
  const hashParams = new URLSearchParams(hash.replace(/^#/, ""));

  for (const [key, value] of hashParams.entries()) {
    merged.set(key, value);
  }

  return merged;
}

export function parseLoginConfirmationNotice(
  search: string,
  hash: string
): LoginConfirmationNotice | null {
  const params = mergeAuthCallbackParams(search, hash);
  const error = params.get("error");

  if (error) {
    return { type: "error" };
  }

  const type = params.get("type");
  const hasToken = Boolean(params.get("token_hash") || params.get("access_token"));

  if (hasToken && type && EMAIL_CONFIRMATION_TYPES.has(type)) {
    return { type: "success" };
  }

  return null;
}
