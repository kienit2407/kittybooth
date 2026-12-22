"use client";

import Link from "next/link";
import { ReturnHomeIcon } from "@/components/icons/ReturnHomeIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[var(--kb-paper)] px-6 py-12 text-center">
      <div className="w-full max-w-md rounded-[var(--kb-radius-bento)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-8 shadow-[var(--kb-shadow-bento)]">
        <div className="mx-auto flex justify-center">
          <KittyMascot
            expression="oops"
            size={120}
            label="Mèo KittyBooth gặp sự cố tạm thời"
          />
        </div>

        <p className="mt-4 inline-flex rounded-[var(--kb-radius-pill)] bg-[var(--kb-danger-soft)] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[var(--kb-danger)] uppercase">
          Sự cố tạm thời
        </p>

        <h1 className="mt-3 text-2xl font-black text-[var(--kb-ink-deep)]">
          Có trục trặc nhỏ ở máy chụp
        </h1>

        <p className="mt-2 text-sm font-semibold text-[var(--kb-ink-soft)]">
          Đừng lo, ảnh của bạn không bị mất. Hãy bấm thử lại hoặc quay về trang
          chủ để tiếp tục nhé.
        </p>

        {error.digest && (
          <p className="kb-tabular mt-3 rounded-[var(--kb-radius-control)] bg-[var(--kb-paper)] px-3 py-1.5 text-xs font-bold text-[var(--kb-ink-muted)]">
            Mã tham chiếu: {error.digest}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <KittyButton
            variant="primary"
            onClick={reset}
            leftIcon={<RetryActionIcon />}
          >
            Thử lại ngay
          </KittyButton>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] px-4 text-sm font-extrabold text-[var(--kb-ink-deep)] shadow-[var(--kb-shadow-btn-neutral)] transition-[transform,box-shadow] active:translate-y-[2px]"
          >
            <ReturnHomeIcon />
            <span>Trang chủ</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
