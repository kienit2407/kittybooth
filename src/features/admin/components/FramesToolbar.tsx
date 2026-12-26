"use client";

import { BulkSlotApprovalIcon } from "@/components/icons/BulkSlotApprovalIcon";
import { AddItemIcon } from "@/components/icons/AddItemIcon";
import { FilterUnverifiedIcon } from "@/components/icons/FilterUnverifiedIcon";
import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySelect } from "@/components/ui/KittySelect";
import type { AdminCategoryItem } from "@/features/admin/core/types";
import { cn } from "@/lib/utils";

export type FrameStatusFilter = "all" | "true" | "false" | "visible" | "hidden";

interface FramesToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  verifiedFilter: FrameStatusFilter;
  onVerifiedFilterChange: (value: FrameStatusFilter) => void;
  unverifiedCount: number;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  shapeFilter: string;
  onShapeFilterChange: (value: string) => void;
  categories: AdminCategoryItem[];
  onCreateNew: () => void;
  onBulkApprove: () => void;
  bulkDisabled: boolean;
  approvalBusy: boolean;
  previewing: boolean;
}

const SHAPE_FILTER_OPTIONS = [
  { value: "all", label: "Mọi hình dáng" },
  { value: "grid", label: "Lưới / Dọc (grid)" },
  { value: "bigrectangle", label: "Chữ nhật lớn" },
  { value: "square", label: "Vuông (square)" },
  { value: "custom", label: "Tuỳ biến (custom)" },
];

const VERIFIED_OPTIONS = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "false", label: "Chờ duyệt" },
  { value: "true", label: "Đã duyệt" },
  { value: "visible", label: "Đang hiện" },
  { value: "hidden", label: "Đã duyệt · Đang ẩn" },
];

export function FramesToolbar({
  search,
  onSearchChange,
  verifiedFilter,
  onVerifiedFilterChange,
  unverifiedCount,
  categoryFilter,
  onCategoryFilterChange,
  shapeFilter,
  onShapeFilterChange,
  categories,
  onCreateNew,
  onBulkApprove,
  bulkDisabled,
  approvalBusy,
  previewing,
}: FramesToolbarProps) {
  const onlyUnverified = verifiedFilter === "false";
  const categoryOptions = [
    { value: "all", label: "Tất cả danh mục" },
    ...categories.map((cat) => ({
      value: cat.slug,
      label: `${cat.name} (${cat.frameCount})`,
    })),
  ];

  return (
    <div className="space-y-3 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onVerifiedFilterChange(onlyUnverified ? "all" : "false")
            }
            disabled={approvalBusy}
            aria-pressed={onlyUnverified}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--kb-radius-pill)] border-2 px-4 text-sm font-extrabold transition-[transform,box-shadow,background-color,border-color] duration-[var(--kb-dur-fast)] active:translate-y-[2px]",
              onlyUnverified
                ? "border-[var(--kb-warning-edge)] bg-[var(--kb-butter)] text-[var(--kb-ink-deep)] shadow-[0_3px_0_var(--kb-butter-deep)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)] hover:border-[var(--kb-warning)]/60 hover:bg-[var(--kb-warning-soft)]/50",
            )}
          >
            <FilterUnverifiedIcon className="h-4 w-4" />
            <span>Chờ duyệt</span>
            <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] px-2 py-0.5 text-xs font-black text-[var(--kb-warning)]">
              {unverifiedCount}
            </span>
          </button>

          <div className="w-52">
            <KittySelect
              value={verifiedFilter}
              onValueChange={(v) =>
                onVerifiedFilterChange(v as FrameStatusFilter)
              }
              disabled={approvalBusy}
              options={VERIFIED_OPTIONS}
              ariaLabel="Lọc trạng thái duyệt khung"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <KittyButton size="sm" variant="neutral" className="border-[var(--kb-success)]/30 bg-[var(--kb-success-soft)] text-[var(--kb-success-edge)]" leftIcon={<BulkSlotApprovalIcon className="h-4 w-4" />} loading={previewing} disabled={bulkDisabled} onClick={onBulkApprove}>
            Duyệt tất cả
          </KittyButton>
          <KittyButton size="sm" leftIcon={<AddItemIcon className="h-4 w-4" />} disabled={approvalBusy} onClick={onCreateNew}>
            Tải khung mới
          </KittyButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
          <input
            id="admin-frames-search"
            name="framesSearch"
            type="search"
            disabled={approvalBusy}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên khung, tên file hoặc danh mục..."
            className="min-h-11 w-full rounded-[var(--kb-radius-control)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3.5 pl-10 text-sm font-bold text-[var(--kb-ink-deep)] focus:border-[var(--kb-strawberry)] focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <KittySelect
            disabled={approvalBusy}
            value={categoryFilter}
            onValueChange={onCategoryFilterChange}
            options={categoryOptions}
            ariaLabel="Lọc khung theo danh mục"
          />
        </div>

        <div className="md:col-span-3">
          <KittySelect
            disabled={approvalBusy}
            value={shapeFilter}
            onValueChange={onShapeFilterChange}
            options={SHAPE_FILTER_OPTIONS}
            ariaLabel="Lọc khung theo hình dáng"
          />
        </div>
      </div>
    </div>
  );
}
