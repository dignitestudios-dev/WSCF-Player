import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  AUTH_REDIRECT,
  DEFAULT_REDIRECT,
  PROTECTED_ROUTES,
} from "@/config/routes";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("auth-token")?.value;

  // The email-verification screens (the link's landing page and the post-payment
  // step) and the password-reset page are deliberately absent from the list
  // below. Verification works signed in or out, and a reset link is its own
  // proof: bouncing a signed-in user to the dashboard would swallow the link.
  const isProtected = PROTECTED_ROUTES.some((r) => pathname.startsWith(r));
  const isAuthPage =
    [
      "/auth/login",
      "/auth/member-login",
      "/auth/forgot-password",
      "/auth/players-rating-lookup",
      "/auth/register",
      "/auth/register-coach",
      "/auth/tournament-participants",
    ].includes(pathname) || pathname.startsWith("/auth/player-profile/");

  if (isProtected && !token) {
    return NextResponse.redirect(new URL(AUTH_REDIRECT, request.url));
  }
  if (isAuthPage && token) {
    return NextResponse.redirect(new URL(DEFAULT_REDIRECT, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

