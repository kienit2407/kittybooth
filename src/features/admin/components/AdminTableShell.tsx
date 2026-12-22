"use client";

import {
  tableFeatures,
  type ReactTable,
  type RowData,
} from "@tanstack/react-table";
import type { ReactNode } from "react";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";

export const adminTableFeatures = tableFeatures({});
export type AdminTableFeatures = typeof adminTableFeatures;

interface AdminTableShellProps<TData extends RowData> {
  table: ReactTable<AdminTableFeatures, TData>;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  hasActiveFilters: boolean;
  onResetFilters?: () => void;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
  skeletonRowCount?: number;
  skeletonRowHeightClass?: string;
  footer?: ReactNode;
}

export function AdminTableShell<TData extends RowData>({
  table,
  loading,
  error,
  onRetry,
  hasActiveFilters,
  onResetFilters,
  emptyTitle,
  emptyDescription,
  emptyAction,
  skeletonRowCount = 6,
  skeletonRowHeightClass = "h-16",
  footer,
}: AdminTableShellProps<TData>) {
  const rows = table.getRowModel().rows;
  const colCount = table.getAllLeafColumns().length;

  if (error && rows.length === 0) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-danger)]/30 bg-[var(--kb-surface-card)] px-6 py-12 text-center shadow-[var(--kb-shadow-soft)]"
      >
        <KittyMascot expression="oops" size={88} />
        <h3 className="mt-3 text-lg font-black text-[var(--kb-ink-deep)]">
          Không thể tải dữ liệu
        </h3>
        <p className="mt-1 max-w-md text-sm font-semibold text-[var(--kb-ink-soft)]">
          {error}
        </p>
        <p className="mt-1 text-xs font-bold text-[var(--kb-ink-muted)]">
          Kiểm tra kết nối mạng hoặc phiên đăng nhập rồi bấm thử lại.
        </p>
        <div className="mt-4">
          <KittyButton
            variant="butter"
            size="sm"
            leftIcon={<RetryActionIcon className="h-4 w-4" />}
            onClick={onRetry}
          >
            Thử tải lại
          </KittyButton>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-soft)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="border-b-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)]"
              >
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={`px-4 py-3 text-xs font-black tracking-wide text-[var(--kb-ink-soft)] uppercase ${header.id === "actions" ? "text-right" : ""}`}
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-[var(--kb-ink-line)]/80">
            {loading && rows.length === 0 ? (
              Array.from({ length: skeletonRowCount }).map((_, idx) => (
                <tr key={`skeleton-${idx}`} className={skeletonRowHeightClass}>
                  <td colSpan={colCount} className="px-4 py-3">
                    <div className="kb-skeleton h-9 w-full rounded-[var(--kb-radius-control)]" />
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={colCount} className="px-6 py-12 text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center rounded-[var(--kb-radius-tile)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)]/65 px-6 py-8">
                    <KittyMascot
                      expression={hasActiveFilters ? "peek" : "sleepy"}
                      size={80}
                    />
                    <h3 className="mt-3 text-base font-black text-[var(--kb-ink-deep)]">
                      {hasActiveFilters
                        ? "Không tìm thấy mục nào phù hợp bộ lọc"
                        : emptyTitle}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[var(--kb-ink-soft)]">
                      {hasActiveFilters
                        ? "Thử bỏ từ khoá tìm kiếm hoặc đặt lại bộ lọc để xem toàn bộ danh sách."
                        : emptyDescription}
                    </p>
                    <div className="mt-4">
                      {hasActiveFilters && onResetFilters ? (
                        <KittyButton
                          variant="neutral"
                          size="sm"
                          onClick={onResetFilters}
                        >
                          Đặt lại bộ lọc
                        </KittyButton>
                      ) : (
                        emptyAction
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors duration-[var(--kb-dur-fast)] hover:bg-[var(--kb-paper)]/65"
                >
                  {row.getAllCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 align-middle text-sm">
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {footer && (
        <div className="border-t-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)]/70 px-4 py-3">
          {footer}
        </div>
      )}
    </div>
  );
}
