"use client";

import type { CSSProperties } from "react";
import { StudioEntryLink } from "../StudioEntryLink";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { StudioCameraNavIcon } from "@/components/icons/StudioCameraNavIcon";
import { DriftingCloudLayer } from "@/components/ui/DriftingCloudLayer";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";

export function GalleryLoadingSkeleton() {
  return (
    <section
      aria-label="Đang tải ảnh đã chụp"
      className="mt-6 columns-2 gap-3.5 sm:columns-3 sm:gap-5 lg:columns-4"
    >
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="mb-4 inline-block w-full break-inside-avoid overflow-hidden"
        >
          <div className="kb-skeleton w-full rounded-[var(--kb-radius-tile)]" style={{ aspectRatio: idx % 2 ? "1 / 1" : "3 / 5" }} />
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
        <StudioEntryLink
          href="/studio"
          className="inline-flex min-h-11 items-center rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-4 text-sm font-extrabold text-[var(--kb-ink-deep)]"
        >
          Vào buồng chụp
        </StudioEntryLink>
      </div>
    </section>
  );
}

export function GalleryEmptyState() {
  return (
    <section
      style={{ ["--kb-bento-edge" as string]: "var(--kb-ink-line-strong)" }}
      className="kb-bento-card relative mx-auto mt-8 flex max-w-2xl flex-col items-center overflow-hidden border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-6 py-12 text-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden opacity-85"
        style={{
          background:
            "linear-gradient(180deg, var(--kb-sky-hero-low) 0%, transparent 100%)",
        }}
      >
        <DriftingCloudLayer
          variant="banner"
          speed={30}
          delay={-8}
          opacityClassName="opacity-70"
          sparkles
        />
      </div>
      <div className="relative z-10 flex h-44 w-52 items-end justify-center" aria-hidden="true">
        <div
          style={{ "--float-dur": "4.8s", "--float-delay": "0s" } as CSSProperties}
          className="kb-float-gentle absolute top-2 left-1"
        >
          <div className="grid -rotate-12 gap-1 rounded-xl border-2 border-[var(--kb-surface-card)] bg-[var(--kb-butter-soft)] p-2 pb-3.5 shadow-[var(--kb-shadow-sticker)]">
            <span className="size-10 rounded-md bg-[var(--kb-strawberry-soft)]" />
            <span className="size-10 rounded-md bg-[var(--kb-peach-soft)]" />
            <span className="size-10 rounded-md bg-[var(--kb-mint-soft)]" />
          </div>
        </div>
        <div
          style={{ "--float-dur": "5.4s", "--float-delay": "-1.8s" } as CSSProperties}
          className="kb-float-gentle absolute top-6 right-1"
        >
          <div className="grid rotate-10 gap-1 rounded-xl border-2 border-[var(--kb-surface-card)] bg-[var(--kb-lavender-soft)] p-1.5 pb-3 shadow-[var(--kb-shadow-sticker)]">
            <span className="size-8 rounded-md bg-[var(--kb-surface-card)]" />
            <span className="size-8 rounded-md bg-[var(--kb-butter-soft)]" />
          </div>
        </div>
        <KittyMascot expression="camera" className="relative z-10" size={146} />
      </div>
      <h2 className="mt-5 font-[family-name:var(--font-display)] text-2xl font-extrabold text-[var(--kb-ink-deep)] sm:text-3xl">
        Chưa có bộ ảnh nào.
      </h2>
      <p className="mt-1.5 max-w-sm text-sm font-semibold text-[var(--kb-ink-soft)]">
        Vào buồng chụp, chọn khung yêu thích và bấm In ảnh để lưu giữ kỷ niệm ngay tại đây.
      </p>
      <StudioEntryLink
        href="/studio"
        className="kb-hover-icon-btn group mt-6 inline-flex min-h-13 items-center gap-2.5 rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] px-7 font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--kb-strawberry-fg)] shadow-[var(--kb-shadow-btn-primary)] transition-transform hover:-translate-y-0.5 active:translate-y-[2px]"
      >
        <StudioCameraNavIcon
          className="size-[22px]"
          style={{
            ["--ni-main" as string]: "var(--kb-surface-card)",
            ["--ni-cut" as string]: "var(--kb-strawberry)",
          }}
        />
        <span>Chụp dải ảnh đầu tiên</span>
      </StudioEntryLink>
    </section>
  );
}
