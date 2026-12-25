"use client";

import { AddSlotIcon } from "@/components/icons/AddSlotIcon";
import { ApproveFrameIcon } from "@/components/icons/ApproveFrameIcon";
import { MoveSlotDownIcon } from "@/components/icons/MoveSlotDownIcon";
import { MoveSlotUpIcon } from "@/components/icons/MoveSlotUpIcon";
import { PreviewSampleIcon } from "@/components/icons/PreviewSampleIcon";
import { RemoveSlotIcon } from "@/components/icons/RemoveSlotIcon";
import { SaveChangesIcon } from "@/components/icons/SaveChangesIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySwitch } from "@/components/ui/KittySwitch";
import type { FrameSlot } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { SlotCoordFields } from "./SlotCoordFields";

interface SlotInspectorPanelProps {
  slots: FrameSlot[];
  selectedIndex: number | null;
  previewSample: boolean;
  isDirty: boolean;
  isVerified: boolean;
  community: boolean;
  savingMode: "draft" | "verify" | null;
  onSelectSlot: (index: number) => void;
  onAddSlot: () => void;
  onRemoveSlot: (index: number) => void;
  onMoveSlot: (fromIndex: number, toIndex: number) => void;
  onUpdateSlot: (index: number, next: FrameSlot) => void;
  onTogglePreviewSample: (checked: boolean) => void;
  onSaveDraft: () => void;
  onSaveAndVerify: () => void;
}

export function SlotInspectorPanel({
  slots,
  selectedIndex,
  previewSample,
  isDirty,
  isVerified,
  community,
  savingMode,
  onSelectSlot,
  onAddSlot,
  onRemoveSlot,
  onMoveSlot,
  onUpdateSlot,
  onTogglePreviewSample,
  onSaveDraft,
  onSaveAndVerify,
}: SlotInspectorPanelProps) {
  const selectedSlot =
    selectedIndex !== null ? (slots[selectedIndex] ?? null) : null;
  const busy = savingMode !== null;

  return (
    <aside className="flex flex-col gap-4 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-4 shadow-[var(--kb-shadow-soft)]">
      <div className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <PreviewSampleIcon className="h-4 w-4 text-[var(--kb-strawberry-deep)]" />
          <div>
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">
              Xem trước ảnh mẫu
            </p>
            <p className="text-[11px] font-semibold text-[var(--kb-ink-soft)]">
              2 lớp + bleed 2.5% dưới PNG
            </p>
          </div>
        </div>
        <KittySwitch
          checked={previewSample}
          onCheckedChange={onTogglePreviewSample}
          ariaLabel="Bật xem trước ảnh mẫu 2 lớp dưới khung PNG"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="kb-tabular text-sm font-black text-[var(--kb-ink-deep)]">
            Danh sách Slot ({slots.length})
          </h2>
          <KittyButton
            size="sm"
            variant="neutral"
            disabled={slots.length >= 16}
            leftIcon={<AddSlotIcon className="h-4 w-4" />}
            onClick={onAddSlot}
          >
            Thêm Slot
          </KittyButton>
        </div>

        {slots.length === 0 ? (
          <div className="rounded-[var(--kb-radius-control)] border-2 border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-4 text-center text-xs font-bold text-[var(--kb-ink-soft)]">
            Chưa có ô ảnh nào. Nhấn &ldquo;Thêm Slot&rdquo; để bắt đầu vẽ ô ảnh
            trên khung.
          </div>
        ) : (
          <div className="kb-scroll-contain max-h-64 space-y-1.5 overflow-y-auto pr-1">
            {slots.map((slot, idx) => {
              const active = selectedIndex === idx;
              return (
                <div
                  key={`inspector-slot-${idx}`}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-[var(--kb-radius-control)] border-2 px-2.5 py-2 transition-colors",
                    active
                      ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/55"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)]/70 hover:bg-[var(--kb-paper-grid)]/70",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSlot(idx)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                  >
                    <span className="kb-tabular inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--kb-radius-sm)] bg-[var(--kb-ink-deep)] text-xs font-black text-[var(--kb-strawberry-fg)]">
                      #{idx + 1}
                    </span>
                    <div className="kb-tabular min-w-0">
                      <p className="truncate text-xs font-extrabold text-[var(--kb-ink-deep)]">
                        {(slot.w * 100).toFixed(1)}% × {(slot.h * 100).toFixed(1)}%
                      </p>
                      <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
                        Xoay {slot.rotation.toFixed(1)}°
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={`Đưa slot #${idx + 1} lên trước`}
                      onClick={() => onMoveSlot(idx, idx - 1)}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--kb-radius-sm)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <MoveSlotUpIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === slots.length - 1}
                      aria-label={`Đưa slot #${idx + 1} xuống sau`}
                      onClick={() => onMoveSlot(idx, idx + 1)}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--kb-radius-sm)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink)] hover:bg-[var(--kb-paper-grid)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <MoveSlotDownIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Xoá slot #${idx + 1}`}
                      onClick={() => onRemoveSlot(idx)}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--kb-radius-sm)] border border-[var(--kb-danger)]/30 bg-[var(--kb-danger-soft)] text-[var(--kb-danger)] hover:brightness-95"
                    >
                      <RemoveSlotIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedSlot && selectedIndex !== null ? (
        <SlotCoordFields
          slot={selectedSlot}
          slotIndex={selectedIndex}
          onChange={(next) => onUpdateSlot(selectedIndex, next)}
        />
      ) : (
        <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)]/60 p-3 text-xs font-semibold text-[var(--kb-ink-soft)]">
          Chọn một ô ảnh trên khung hoặc trong danh sách để tinh chỉnh toạ độ
          chính xác và góc xoay.
        </div>
      )}

      <div className="mt-auto space-y-2.5 border-t-2 border-[var(--kb-ink-line)] pt-4">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span className="text-[var(--kb-ink-soft)]">Trạng thái:</span>
          <span
            className={
              isDirty
                ? "text-[var(--kb-warning)]"
                : isVerified
                  ? "text-[var(--kb-success)]"
                  : "text-[var(--kb-ink-soft)]"
            }
          >
            {isDirty
              ? "Có thay đổi chưa lưu"
              : isVerified
                ? community ? "Đã xuất bản" : "Đã lưu & Đã duyệt"
                : community ? "Đã lưu nháp (chưa xuất bản)" : "Đã lưu nháp (chưa duyệt)"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <KittyButton
            variant="neutral"
            size="md"
            loading={savingMode === "draft"}
            disabled={busy}
            leftIcon={<SaveChangesIcon className="h-4 w-4" />}
            onClick={onSaveDraft}
          >
            Lưu nháp
          </KittyButton>

          <KittyButton
            variant="primary"
            size="md"
            loading={savingMode === "verify"}
            disabled={busy || slots.length === 0}
            leftIcon={<ApproveFrameIcon className="h-4 w-4" />}
            onClick={onSaveAndVerify}
          >
            {community ? "Lưu & xuất bản" : "Lưu & đánh dấu đã duyệt"}
          </KittyButton>
        </div>
      </div>
    </aside>
  );
}
