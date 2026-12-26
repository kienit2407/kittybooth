import type { AdminFramesSummary } from "@/features/admin/core/types";

interface AdminSummaryCardsProps {
  frameSummary: AdminFramesSummary | null;
  categoryCount: number | null;
  stickerCount: number | null;
}

export function AdminSummaryCards({
  frameSummary,
  categoryCount,
  stickerCount,
}: AdminSummaryCardsProps) {
  return (
    <section
      aria-label="Tổng quan dữ liệu"
      className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4"
    >
      <div className="rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-soft)]">
        <p className="text-xs font-black text-[var(--kb-ink-soft)] uppercase">
          Tổng khung ảnh
        </p>
        <p className="kb-tabular mt-1 text-2xl font-black text-[var(--kb-ink-deep)]">
          {frameSummary?.totalFrames ?? "—"}
        </p>
      </div>
      <div className="rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-warning)]/35 bg-[var(--kb-warning-soft)]/70 p-4">
        <p className="text-xs font-black text-[var(--kb-warning)] uppercase">
          Chờ duyệt
        </p>
        <p className="kb-tabular mt-1 text-2xl font-black text-[var(--kb-ink-deep)]">
          {frameSummary?.unverifiedCount ?? "—"}
        </p>
      </div>
      <div className="rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-success)]/30 bg-[var(--kb-success-soft)]/70 p-4">
        <p className="text-xs font-black text-[var(--kb-success)] uppercase">
          Đã duyệt
        </p>
        <p className="kb-tabular mt-1 text-2xl font-black text-[var(--kb-ink-deep)]">
          {frameSummary?.verifiedCount ?? "—"}
        </p>
        <p className="kb-tabular mt-1 text-xs font-bold text-[var(--kb-success-edge)]">{frameSummary?.publishedCount ?? "—"} hiện · {frameSummary?.hiddenApprovedCount ?? "—"} ẩn</p>
      </div>
      <div className="rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-peach-soft)]/60 p-4">
        <p className="text-xs font-black text-[var(--kb-peach-deep)] uppercase">
          Danh mục / Sticker
        </p>
        <p className="kb-tabular mt-1 text-2xl font-black text-[var(--kb-ink-deep)]">
          {categoryCount ?? "—"} / {stickerCount ?? "—"}
        </p>
      </div>
    </section>
  );
}
