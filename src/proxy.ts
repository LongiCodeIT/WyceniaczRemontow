import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/backend/auth/session-cookies";
import { protectedPathPrefixes, routes } from "@/shared/routes";

// Optimistic check only: redirects visitors without a session cookie away from protected pages.
// It does not touch the database; the real check is requireCurrentUser() on the server.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = protectedPathPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (isProtected && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL(routes.login, request.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
