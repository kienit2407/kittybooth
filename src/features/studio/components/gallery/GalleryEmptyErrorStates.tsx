"use client";

import Link from "next/link";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";

export function GalleryLoadingSkeleton() {
  return (
    <section
      aria-label="Đang tải ảnh đã chụp"
      className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4"
    >
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-[var(--kb-radius-card)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-2.5"
        >
          <div className="kb-skeleton aspect-[3/4] w-full rounded-[var(--kb-radius-tile)]" />
          <div className="kb-skeleton mt-2.5 h-3.5 w-3/4 rounded-full" />
          <div className="kb-skeleton mt-1.5 h-3 w-1/2 rounded-full" />
        </div>
      ))}
    </section>
  );
}

export function GalleryErrorState({
  message,
  onRetry,
}: {
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <section className="mt-8 flex flex-col items-center rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-danger)]/30 bg-[var(--kb-surface-card)] px-6 py-10 text-center shadow-[var(--kb-shadow-soft)]">
      <KittyMascot expression="oops" size={100} />
      <h2 className="mt-3 text-lg font-black text-[var(--kb-ink-deep)]">
        Không thể mở kho ảnh cục bộ
      </h2>
      <p className="mt-1.5 max-w-md text-sm font-semibold text-[var(--kb-ink-soft)]">
        {message ??
          "Trình duyệt đang giới hạn lưu trữ IndexedDB. Hãy tắt chế độ ẩn danh hoặc giải phóng bộ nhớ rồi thử lại."}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        <KittyButton
          variant="primary"
          size="md"
          leftIcon={<RetryActionIcon className="h-4 w-4" />}
          onClick={onRetry}
        >
          Thử tải lại
        </KittyButton>
        <Link
          href="/studio"
          className="inline-flex min-h-11 items-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-4 text-sm font-extrabold text-[var(--kb-ink-deep)]"
        >
          Vào chụp ngay
        </Link>
      </div>
    </section>
  );
}

export function GalleryEmptyState() {
  return (
    <section className="mt-8 flex flex-col items-center rounded-[var(--kb-radius-bento)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-6 py-12 text-center">
      <KittyMascot expression="peek" size={112} />
      <p className="mt-2 text-xs font-black tracking-wider text-[var(--kb-ink-muted)] uppercase">
        Album đang trống
      </p>
      <h2 className="mt-1.5 text-xl font-black text-[var(--kb-ink-deep)]">
        Chưa có tấm ảnh KittyBooth nào
      </h2>
      <p className="mt-1.5 max-w-md text-sm font-semibold text-[var(--kb-ink-soft)]">
        Bắt đầu chụp bộ photobooth đầu tiên của bạn — mỗi lần bấm &ldquo;In ảnh&rdquo;, một bản HD sẽ tự động được lưu gọn gàng tại đây.
      </p>
      <Link
        href="/studio"
        className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-[var(--kb-radius-tile)] bg-[var(--kb-strawberry)] px-6 text-base font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform active:translate-y-[3px]"
      >
        <StudioCameraNavIcon
          className="h-5 w-5"
          style={{
            ["--ni-main" as string]: "var(--kb-surface-card)",
            ["--ni-cut" as string]: "var(--kb-strawberry)",
          }}
        />
        <span>Vào chụp ngay</span>
      </Link>
    </section>
  );
}
