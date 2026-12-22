"use client";

import { LoadMoreFramesIcon } from "@/components/icons/LoadMoreFramesIcon";
import { ResetSlotCropIcon } from "@/components/icons/ResetSlotCropIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { SwapSlotsIcon } from "@/components/icons/SwapSlotsIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySlider } from "@/components/ui/KittySlider";
import { cn } from "@/lib/utils";
import {
  buildCanvasFilterString,
  COLOR_FILTER_PRESETS,
} from "../../core/color-filters";
import {
  DEFAULT_SLOT_TRANSFORM,
  isBasicFrameCategory,
  type BasicFrameBackground,
  type ColorFilterId,
  type SlotTransform,
} from "../../core/editor-types";
import type { StudioFrame, StudioShot } from "../../core/studio-types";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";
import { BasicColorPickerSection } from "../mobile/BasicColorPickerSection";

export function DesktopFramePanel({
  catalog,
  activeFrame,
  basicBg,
  onSelectFrame,
  onChangeBasicBg,
}: {
  catalog: UseStudioCatalogResult;
  activeFrame: StudioFrame | null;
  basicBg: BasicFrameBackground;
  onSelectFrame: (frame: StudioFrame) => void;
  onChangeBasicBg: (patch: Partial<BasicFrameBackground>) => void;
}) {
  return (
    <div className="space-y-3">
      {isBasicFrameCategory(activeFrame) && (
        <BasicColorPickerSection
          basicBg={basicBg}
          onChangeBasicBg={onChangeBasicBg}
        />
      )}

      <div className="relative">
        <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
        <input
          id="kb-desktop-editor-frame-search"
          name="editorFrameSearch"
          type="search"
          value={catalog.searchQuery}
          onChange={(e) => catalog.setSearchQuery(e.target.value)}
          placeholder="Tìm khung ảnh..."
          className="h-10 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3 pl-9 text-xs font-bold text-[var(--kb-ink-deep)]"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => catalog.setSelectedCategory("all")}
          className={cn(
            "cursor-pointer rounded-[var(--kb-radius-pill)] border px-2.5 py-1 text-[11px] font-extrabold",
            catalog.selectedCategory === "all"
              ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
              : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)]",
          )}
        >
          Tất cả
        </button>
        {catalog.categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => catalog.setSelectedCategory(cat.slug)}
            className={cn(
              "cursor-pointer rounded-[var(--kb-radius-pill)] border px-2.5 py-1 text-[11px] font-extrabold",
              catalog.selectedCategory === cat.slug
                ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-soft)]",
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {catalog.error ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)]/50 p-4 text-center">
          <KittyMascot expression="oops" size={64} animate={false} />
          <p className="mt-2 text-xs font-extrabold text-[var(--kb-ink-deep)]">
            {catalog.error}
          </p>
          <KittyButton
            variant="primary"
            size="sm"
            className="mt-3"
            leftIcon={<RetryActionIcon className="h-3.5 w-3.5" />}
            onClick={catalog.retry}
          >
            Thử tải lại khung
          </KittyButton>
        </div>
      ) : catalog.loading && catalog.frames.length === 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="kb-skeleton aspect-[3/4] w-full rounded-[var(--kb-radius-tile)]"
            />
          ))}
        </div>
      ) : catalog.frames.length === 0 ? (
        <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-5 text-center">
          <KittyMascot expression="peek" size={64} animate={false} />
          <p className="mt-2 text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Không tìm thấy khung ảnh phù hợp
          </p>
          <KittyButton
            variant="neutral"
            size="sm"
            className="mt-3"
            onClick={catalog.resetFilters}
          >
            Xem tất cả khung
          </KittyButton>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {catalog.frames.map((frame) => {
            const active = activeFrame?.id === frame.id;
            return (
              <button
                key={frame.id}
                type="button"
                onClick={() => onSelectFrame(frame)}
                className={cn(
                  "flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-surface-card)] p-1.5 text-left transition-all",
                  active
                    ? "border-[var(--kb-strawberry)] shadow-[0_3px_0_var(--kb-strawberry)]"
                    : "border-[var(--kb-ink-line)] hover:border-[var(--kb-ink-line-strong)]",
                )}
              >
                <div className="kb-checkerboard aspect-[3/4] w-full overflow-hidden rounded-[var(--kb-radius-sm)] p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={frame.thumbnailUrl}
                    alt={frame.name}
                    width={140}
                    height={186}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
                <p className="mt-1 truncate text-[11px] font-black text-[var(--kb-ink-deep)]">
                  {frame.name}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {catalog.hasMore && (
        <KittyButton
          variant="neutral"
          size="sm"
          className="w-full"
          loading={catalog.loadingMore}
          leftIcon={<LoadMoreFramesIcon className="h-4 w-4" />}
          onClick={catalog.loadMore}
        >
          Tải thêm ({catalog.frames.length}/{catalog.totalFrames})
        </KittyButton>
      )}
    </div>
  );
}

export function DesktopSlotsPanel({
  activeFrame,
  shots,
  slotAssignments,
  slotTransforms,
  selectedSlotIndex,
  onSelectSlot,
  onAssignShot,
  onSwapSlots,
  onUpdateTransform,
  onResetTransform,
}: {
  activeFrame: StudioFrame | null;
  shots: readonly StudioShot[];
  slotAssignments: Readonly<Record<number, string>>;
  slotTransforms: Readonly<Record<number, SlotTransform>>;
  selectedSlotIndex: number;
  onSelectSlot: (idx: number) => void;
  onAssignShot: (slotIndex: number, shotId: string) => void;
  onSwapSlots: (a: number, b: number) => void;
  onUpdateTransform: (slotIndex: number, patch: Partial<SlotTransform>) => void;
  onResetTransform: (slotIndex: number) => void;
}) {
  const slotCount = activeFrame?.slots.length ?? 0;
  if (slotCount === 0) {
    return (
      <div className="rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-5 text-center text-xs font-bold text-[var(--kb-ink-soft)]">
        Hãy chọn một khung ảnh ở tab <strong>Khung</strong> để căn chỉnh các ô ảnh.
      </div>
    );
  }

  const currentTransform = slotTransforms[selectedSlotIndex] ?? DEFAULT_SLOT_TRANSFORM;
  const nextSlot = slotCount > 1 ? (selectedSlotIndex + 1) % slotCount : 0;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-black text-[var(--kb-ink-deep)]">Chọn ô cần chỉnh</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {Array.from({ length: slotCount }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectSlot(idx)}
              className={cn(
                "kb-tabular min-h-9 cursor-pointer rounded-[var(--kb-radius-control)] border-2 px-3 text-xs font-black",
                selectedSlotIndex === idx
                  ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)] text-[var(--kb-strawberry-deep)]"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink)]",
              )}
            >
              Ô #{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        <KittySlider
          label={`Phóng to Ô #${selectedSlotIndex + 1}`}
          min={100}
          max={240}
          step={5}
          unit="%"
          value={Math.round(currentTransform.zoom * 100)}
          onValueChange={(v) => onUpdateTransform(selectedSlotIndex, { zoom: v / 100 })}
        />

        <div className="grid grid-cols-2 gap-2">
          {slotCount > 1 && (
            <KittyButton
              variant="butter"
              size="sm"
              leftIcon={<SwapSlotsIcon className="h-4 w-4" />}
              onClick={() => onSwapSlots(selectedSlotIndex, nextSlot)}
            >
              Đổi ↔ Ô #{nextSlot + 1}
            </KittyButton>
          )}
          <KittyButton
            variant="neutral"
            size="sm"
            leftIcon={<ResetSlotCropIcon className="h-4 w-4" />}
            onClick={() => onResetTransform(selectedSlotIndex)}
          >
            Căn mặc định
          </KittyButton>
        </div>
      </div>

      <div>
        <p className="text-xs font-black text-[var(--kb-ink-deep)]">
          Đổi ảnh cho Ô #{selectedSlotIndex + 1}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {shots.map((shot, idx) => {
            const assigned = slotAssignments[selectedSlotIndex] === shot.id;
            return (
              <button
                key={shot.id}
                type="button"
                onClick={() => onAssignShot(selectedSlotIndex, shot.id)}
                className={cn(
                  "relative aspect-square cursor-pointer overflow-hidden rounded-[var(--kb-radius-control)] border-2",
                  assigned
                    ? "border-[var(--kb-strawberry)] ring-2 ring-[var(--kb-strawberry-soft)]"
                    : "border-[var(--kb-ink-line)]",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.objectUrl}
                  alt={`Ảnh ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DesktopFilterPanel({
  activeFilterId,
  filterIntensity,
  samplePhotoUrl,
  onSelectFilter,
  onChangeIntensity,
}: {
  activeFilterId: ColorFilterId;
  filterIntensity: number;
  samplePhotoUrl: string | null;
  onSelectFilter: (id: ColorFilterId) => void;
  onChangeIntensity: (v: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
        <KittySlider
          label="Cường độ bộ lọc"
          min={0}
          max={100}
          unit="%"
          disabled={activeFilterId === "original"}
          value={activeFilterId === "original" ? 0 : filterIntensity}
          onValueChange={onChangeIntensity}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        {COLOR_FILTER_PRESETS.map((preset) => {
          const active = activeFilterId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectFilter(preset.id)}
              className={cn(
                "flex cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-surface-card)] p-1.5 text-left transition-all",
                active
                  ? "border-[var(--kb-strawberry)] shadow-[0_3px_0_var(--kb-strawberry)]"
                  : "border-[var(--kb-ink-line)] hover:border-[var(--kb-ink-line-strong)]",
              )}
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[var(--kb-radius-sm)] bg-[var(--kb-paper-grid)]">
                {samplePhotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={samplePhotoUrl}
                    alt={preset.label}
                    style={{ filter: buildCanvasFilterString(preset.id, 90) }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    style={{ backgroundColor: preset.swatch }}
                  />
                )}
              </div>
              <p className="mt-1 truncate text-[11px] font-black text-[var(--kb-ink-deep)]">
                {preset.label}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
