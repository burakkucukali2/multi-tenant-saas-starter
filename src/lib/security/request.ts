import { NextRequest, NextResponse } from "next/server";

export const DEFAULT_MAX_JSON_BYTES = 64 * 1024;

export function enforceJsonContentType(req: NextRequest): NextResponse | null {
  if (req.method === "GET" || req.method === "HEAD") {
    return null;
  }

  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return NextResponse.json({ error: "Unsupported Media Type" }, { status: 415 });
  }

  return null;
}

export function enforceBodySizeLimit(
  req: NextRequest,
  maxBytes = DEFAULT_MAX_JSON_BYTES
): NextResponse | null {
  const contentLength = req.headers.get("content-length");
  if (!contentLength) {
    return null;
  }

  const size = Number.parseInt(contentLength, 10);
  if (Number.isFinite(size) && size > maxBytes) {
    return NextResponse.json({ error: "Payload Too Large" }, { status: 413 });
  }

  return null;
}

export async function parseJsonBody<T>(
  req: NextRequest,
  maxBytes = DEFAULT_MAX_JSON_BYTES
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  const sizeError = enforceBodySizeLimit(req, maxBytes);
  if (sizeError) {
    return { ok: false, response: sizeError };
  }

  const raw = await req.text();
  if (raw.length > maxBytes) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Payload Too Large" }, { status: 413 }),
    };
  }

  if (!raw.trim()) {
    return { ok: true, data: {} as T };
  }

  try {
    return { ok: true, data: JSON.parse(raw) as T };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Invalid JSON" }, { status: 400 }),
    };
  }
}
