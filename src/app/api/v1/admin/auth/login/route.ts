import { NextResponse, type NextRequest } from "next/server";
import { buildGoogleAuthUrl } from "@/lib/auth/google";
import {
  ADMIN_OAUTH_STATE_COOKIE,
  createOAuthStateToken,
  getAdminCookieOptions,
  sanitizeAdminReturnUrl,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const returnUrl = sanitizeAdminReturnUrl(
    request.nextUrl.searchParams.get("returnUrl"),
  );

  try {
    const { nonce, cookieToken } = await createOAuthStateToken(returnUrl);
    const googleAuthUrl = buildGoogleAuthUrl(nonce);

    const response = NextResponse.redirect(googleAuthUrl);
    response.cookies.set(
      ADMIN_OAUTH_STATE_COOKIE,
      cookieToken,
      getAdminCookieOptions(60 * 10),
    );
    return response;
  } catch {
    const fallback = new URL("/admin/login", request.url);
    fallback.searchParams.set("error", "oauth_config");
    return NextResponse.redirect(fallback);
  }
}
