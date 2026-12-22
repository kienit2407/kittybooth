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
      className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,clamp(126px,35vw,224px)),1fr))] gap-4"
    >
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden"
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
        Không mở được thư viện ảnh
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
          Vào buồng chụp
        </Link>
      </div>
    </section>
  );
}

export function GalleryEmptyState() {
  return (
    <section className="mx-auto mt-10 flex max-w-xl flex-col items-center rounded-[var(--kb-radius-bento)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-surface-card)] px-6 py-12 text-center shadow-[var(--kb-shadow-soft)]">
      <div className="relative flex h-44 w-44 items-end justify-center" aria-hidden="true">
        <div className="absolute top-1 left-0 grid -rotate-12 gap-1 rounded-xl border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-2 pb-3.5 shadow-[var(--kb-shadow-btn-neutral)]">
          <span className="size-10 rounded-md bg-[var(--kb-strawberry-soft)]" />
          <span className="size-10 rounded-md bg-[var(--kb-butter-soft)]" />
          <span className="size-10 rounded-md bg-[var(--kb-mint-soft)]" />
        </div>
        <KittyMascot expression="camera" className="relative ml-8" size={142} />
      </div>
      <h2 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)]">
        Chưa có bộ ảnh nào
      </h2>
      <p className="mt-1.5 max-w-xs text-sm font-semibold text-[var(--kb-ink-soft)]">
        Vào buồng chụp, chọn khung yêu thích và bấm In ảnh để lưu giữ kỷ niệm ngay tại đây.
      </p>
      <Link
        href="/studio"
        className="group mt-6 inline-flex min-h-12 items-center gap-2 rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-6 font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px]"
      >
        <StudioCameraNavIcon
          className="h-5 w-5"
          style={{
            ["--ni-main" as string]: "var(--kb-surface-card)",
            ["--ni-cut" as string]: "var(--kb-strawberry)",
          }}
        />
        <span>Chụp dải ảnh đầu tiên</span>
      </Link>
    </section>
  );
}
