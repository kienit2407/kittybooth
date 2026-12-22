import Link from "next/link";
import { AdminShieldNavIcon } from "@/components/icons/AdminShieldNavIcon";
import { GoogleSignInIcon } from "@/components/icons/GoogleSignInIcon";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { sanitizeAdminReturnUrl } from "@/lib/auth/session";

const ERROR_MESSAGES: Record<string, string> = {
  oauth_denied: "Bạn đã huỷ đăng nhập Google.",
  invalid_state: "Phiên xác thực đã hết hạn hoặc không hợp lệ. Vui lòng thử lại.",
  email_unverified: "Tài khoản Google của bạn chưa xác minh email.",
  not_allowed:
    "Email này không nằm trong danh sách quản trị viên KittyBooth (ADMIN_ALLOWED_EMAILS).",
  oauth_exchange_failed:
    "Không thể hoàn tất xác thực với Google. Kiểm tra lại Redirect URI và thử lại.",
  oauth_config: "Thiếu cấu hình Google OAuth trên máy chủ.",
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string; returnUrl?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;
  const errorMessage = params.error ? ERROR_MESSAGES[params.error] : undefined;
  const returnUrl = sanitizeAdminReturnUrl(params.returnUrl);
  const loginHref = `/api/v1/admin/auth/login?returnUrl=${encodeURIComponent(returnUrl)}`;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[var(--kb-paper)] px-5 py-12">
      <div className="w-full max-w-md rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-8 text-center shadow-[var(--kb-shadow-bento)]">
        <div className="mx-auto flex justify-center">
          <KittyMascot expression="peek" size={108} />
        </div>

        <div className="mt-4 inline-flex items-center gap-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-lavender-soft)] px-3.5 py-1 text-xs font-extrabold text-[var(--kb-lavender-deep)]">
          <AdminShieldNavIcon
            className="h-4 w-4"
            style={{
              ["--ni-main" as string]: "var(--kb-lavender)",
              ["--ni-cut" as string]: "var(--kb-lavender-soft)",
            }}
          />
          <span>Khu vực quản trị KittyBooth</span>
        </div>

        <h1 className="mt-3 text-2xl font-black text-[var(--kb-ink-deep)]">
          Đăng nhập Quản trị viên
        </h1>
        <p className="mt-2 text-sm font-semibold text-[var(--kb-ink-soft)]">
          Chỉ tài khoản Google nằm trong danh sách cho phép mới có thể truy cập
          bảng điều khiển khung ảnh &amp; sticker.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)] px-4 py-3 text-left text-xs font-extrabold text-[var(--kb-danger)]"
          >
            {errorMessage}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={loginHref}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-[var(--kb-radius-tile)] bg-[var(--kb-strawberry)] px-5 text-[15px] font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-[transform,box-shadow] active:translate-y-[3px] active:shadow-[var(--kb-shadow-btn-primary-pressed)]"
          >
            <GoogleSignInIcon />
            <span>Đăng nhập bằng Google</span>
          </a>

          <Link
            href="/"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-4 text-sm font-extrabold text-[var(--kb-ink)] transition-colors hover:bg-[var(--kb-paper-grid)]"
          >
            <ReturnHomeIcon className="h-4 w-4" />
            <span>Quay về trang chủ</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
