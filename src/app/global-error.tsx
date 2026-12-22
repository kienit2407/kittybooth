"use client";

import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyMascot } from "@/components/ui/KittyMascot";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="vi">
      <body className="flex min-h-dvh items-center justify-center bg-[var(--kb-paper,#fffaf0)] p-6 font-sans text-[var(--kb-ink,#352824)]">
        <div className="w-full max-w-md rounded-[28px] border-2 border-[var(--kb-ink-line,#e8dccb)] bg-[var(--kb-surface-card,#fffefa)] p-8 text-center">
          <div className="mx-auto flex justify-center">
            <KittyMascot expression="oops" size={112} animate={false} />
          </div>
          <h1 className="mt-4 text-2xl font-black">
            KittyBooth cần tải lại trang
          </h1>
          <p className="mt-2 text-sm font-semibold text-[var(--kb-ink-soft,#7d6c65)]">
            Đã xảy ra lỗi không mong muốn ở cấp hệ thống. Bấm nút bên dưới để
            khôi phục ngay.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[var(--kb-strawberry,#ee6c7f)] px-5 text-sm font-extrabold text-[var(--kb-strawberry-fg,#fffdfa)]"
          >
            <RetryActionIcon />
            <span>Tải lại KittyBooth</span>
          </button>
        </div>
      </body>
    </html>
  );
}
