import { applySecurityHeaders } from "@lib/security/headers";
import { NextResponse } from "next/server";

export function withSecurityHeaders(response: NextResponse): NextResponse {
  applySecurityHeaders(response.headers);
  return response;
}
