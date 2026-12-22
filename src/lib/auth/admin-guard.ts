import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
  type AdminSession,
} from "./session";

export type AdminGuardResult =
  | { ok: true; session: AdminSession }
  | { ok: false; response: NextResponse };

export async function requireAdminSession(
  request: NextRequest,
): Promise<AdminGuardResult> {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);

  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "UNAUTHORIZED",
          message: "Yêu cầu đăng nhập quản trị viên KittyBooth.",
        },
        { status: 401 },
      ),
    };
  }

  return { ok: true, session };
}

export async function getServerAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  return verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}
