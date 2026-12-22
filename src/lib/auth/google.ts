import { z } from "zod";
import { getAdminOAuthConfig } from "@/lib/env";

const googleTokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().optional(),
});

const googleUserInfoSchema = z.object({
  email: z.string().email(),
  email_verified: z.boolean(),
  name: z.string().optional(),
  picture: z.string().url().optional(),
});

export type GoogleAdminProfile = z.infer<typeof googleUserInfoSchema>;

export function getGoogleCallbackUrl(): string {
  const { appUrl } = getAdminOAuthConfig();
  return `${appUrl}/api/v1/admin/auth/callback`;
}

export function buildGoogleAuthUrl(state: string): string {
  const { googleClientId } = getAdminOAuthConfig();
  const params = new URLSearchParams({
    client_id: googleClientId,
    redirect_uri: getGoogleCallbackUrl(),
    response_type: "code",
    scope: "openid email profile",
    access_type: "online",
    prompt: "select_account",
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCodeForProfile(
  code: string,
): Promise<GoogleAdminProfile> {
  const { googleClientId, googleClientSecret } = getAdminOAuthConfig();

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: googleClientId,
      client_secret: googleClientSecret,
      redirect_uri: getGoogleCallbackUrl(),
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });

  if (!tokenRes.ok) {
    throw new Error("Không thể xác thực mã đăng nhập với Google.");
  }

  const tokenJson = googleTokenResponseSchema.safeParse(await tokenRes.json());
  if (!tokenJson.success) {
    throw new Error("Phản hồi mã thông báo Google không hợp lệ.");
  }

  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: {
      Authorization: `Bearer ${tokenJson.data.access_token}`,
    },
    cache: "no-store",
  });

  if (!userRes.ok) {
    throw new Error("Không thể tải thông tin tài khoản Google.");
  }

  const userJson = googleUserInfoSchema.safeParse(await userRes.json());
  if (!userJson.success) {
    throw new Error("Dữ liệu hồ sơ Google không hợp lệ.");
  }

  return userJson.data;
}
