import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = await verifyAdminSessionToken(token);

  if (!session) {
    return NextResponse.json(
      { authenticated: false, admin: null },
      { status: 401 },
    );
  }

  return NextResponse.json({
    authenticated: true,
    admin: {
      email: session.email,
      name: session.name,
      picture: session.picture ?? null,
    },
  });
}
