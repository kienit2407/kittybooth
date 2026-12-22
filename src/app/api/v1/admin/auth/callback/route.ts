import { NextResponse, type NextRequest } from "next/server";
import { exchangeGoogleCodeForProfile } from "@/lib/auth/google";
import {
  ADMIN_OAUTH_STATE_COOKIE,
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAllowedAdminEmail,
  verifyOAuthStateToken,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

function redirectWithError(request: NextRequest, code: string) {
  const url = new URL("/admin/login", request.url);
  url.searchParams.set("error", code);
  const response = NextResponse.redirect(url);
  response.cookies.delete(ADMIN_OAUTH_STATE_COOKIE);
  return response;
}

export async function GET(request: NextRequest) {
  const oauthError = request.nextUrl.searchParams.get("error");
  if (oauthError) {
    return redirectWithError(request, "oauth_denied");
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const stateCookie = request.cookies.get(ADMIN_OAUTH_STATE_COOKIE)?.value;

  const verifiedState = await verifyOAuthStateToken(stateCookie, state);
  if (!code || !verifiedState) {
    return redirectWithError(request, "invalid_state");
  }

  try {
    const profile = await exchangeGoogleCodeForProfile(code);

    if (!profile.email_verified) {
      return redirectWithError(request, "email_unverified");
    }

    if (!isAllowedAdminEmail(profile.email)) {
      return redirectWithError(request, "not_allowed");
    }

    const sessionToken = await createAdminSessionToken({
      email: profile.email,
      name: profile.name ?? profile.email,
      picture: profile.picture,
    });

    const destination = new URL(verifiedState.returnUrl, request.url);
    const response = NextResponse.redirect(destination);
    response.cookies.delete(ADMIN_OAUTH_STATE_COOKIE);
    response.cookies.set(
      ADMIN_SESSION_COOKIE,
      sessionToken,
      getAdminCookieOptions(ADMIN_SESSION_TTL_SECONDS),
    );
    return response;
  } catch {
    return redirectWithError(request, "oauth_exchange_failed");
  }
}
