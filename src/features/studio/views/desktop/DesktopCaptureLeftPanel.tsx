"use client";

import { BeautySparkleIcon } from "@/components/icons/BeautySparkleIcon";
import { LoadMoreFramesIcon } from "@/components/icons/LoadMoreFramesIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { SearchCatalogIcon } from "@/components/icons/SearchCatalogIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittyMascot } from "@/components/ui/KittyMascot";
import { KittySlider } from "@/components/ui/KittySlider";
import { KittySwitch } from "@/components/ui/KittySwitch";
import { cn } from "@/lib/utils";
import {
  CAPTURE_LAYOUT_PRESETS,
  type BeautySettings,
  type CaptureFlowMode,
  type CaptureLayoutPresetId,
  type StudioFrame,
} from "../../core/studio-types";
import type { UseStudioCatalogResult } from "../../hooks/useStudioCatalog";

interface DesktopCaptureLeftPanelProps {
  flowMode: CaptureFlowMode;
  layoutPreset: CaptureLayoutPresetId;
  shootExtra: boolean;
  activeFrame: StudioFrame | null;
  ghostOpacity: number;
  fillLightEnabled: boolean;
  fillLightWarmth: number;
  beauty: BeautySettings;
  engineMode: "webgl" | "canvas2d";
  catalog: UseStudioCatalogResult;
  onSelectLayout: (id: CaptureLayoutPresetId) => void;
  onToggleShootExtra: (enabled: boolean) => void;
  onSelectFrame: (frame: StudioFrame) => void;
  onChangeGhostOpacity: (opacity: number) => void;
  onChangeFillWarmth: (warmth: number) => void;
  onChangeBeauty: (field: keyof BeautySettings, value: number) => void;
  onResetBeauty: () => void;
}

export function DesktopCaptureLeftPanel({
  flowMode,
  layoutPreset,
  shootExtra,
  activeFrame,
  ghostOpacity,
  fillLightEnabled,
  fillLightWarmth,
  beauty,
  engineMode,
  catalog,
  onSelectLayout,
  onToggleShootExtra,
  onSelectFrame,
  onChangeGhostOpacity,
  onChangeFillWarmth,
  onChangeBeauty,
  onResetBeauty,
}: DesktopCaptureLeftPanelProps) {
  return (
    <aside className="kb-scroll-contain flex h-full w-[304px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-[var(--kb-ink-line)] bg-[var(--kb-surface-studio-panel)] p-4">
      {flowMode === "shoot-first" ? (
        <section className="space-y-3">
          <p className="text-xs font-black tracking-wider text-[var(--kb-ink-soft)] uppercase">
            Bố cục chụp tự do
          </p>
          <div className="space-y-2">
            {CAPTURE_LAYOUT_PRESETS.map((preset) => {
              const active = layoutPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectLayout(preset.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[var(--kb-radius-tile)] border-2 px-3.5 py-2.5 text-left transition-all",
                    active
                      ? "border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/70 shadow-[0_3px_0_var(--kb-strawberry)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] hover:bg-[var(--kb-paper-grid)]",
                  )}
                >
                  <div>
                    <p className="text-sm font-black text-[var(--kb-ink-deep)]">
                      {preset.label}
                    </p>
                    <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
                      {preset.description}
                    </p>
                  </div>
                  <span className="kb-tabular rounded-[var(--kb-radius-pill)] bg-[var(--kb-surface-card)] px-2.5 py-0.5 text-xs font-black text-[var(--kb-ink-deep)]">
                    {shootExtra ? preset.extraShotCount : preset.baseShotCount} tấm
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/70 p-3">
            <div>
              <p className="text-xs font-black text-[var(--kb-ink-deep)]">
                Chụp dư & chọn lọc
              </p>
              <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
                Chụp 6–8 tấm rồi chọn đẹp nhất
              </p>
            </div>
            <KittySwitch
              checked={shootExtra}
              onCheckedChange={onToggleShootExtra}
              ariaLabel="Bật chế độ chụp dư và chọn lọc"
            />
          </div>
        </section>
      ) : (
        <section className="flex shrink-0 flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-black tracking-wider text-[var(--kb-ink-soft)] uppercase">
              Chọn khung ({catalog.totalFrames})
            </p>
            {activeFrame && (
              <span className="max-w-[140px] truncate rounded-full bg-[var(--kb-strawberry-soft)] px-2 py-0.5 text-[10px] font-black text-[var(--kb-strawberry-deep)]">
                {activeFrame.name}
              </span>
            )}
          </div>

          <div className="relative">
            <SearchCatalogIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--kb-ink-soft)]" />
            <input
              id="kb-desktop-capture-frame-search"
              name="captureFrameSearch"
              type="search"
              value={catalog.searchQuery}
              onChange={(e) => catalog.setSearchQuery(e.target.value)}
              placeholder="Tìm khung Idol, Basic..."
              className="h-10 w-full rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-input)] pr-3 pl-9 text-xs font-bold text-[var(--kb-ink-deep)] placeholder:text-[var(--kb-ink-muted)]"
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

          {activeFrame && (
            <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-2">
              <KittySlider
                label="Độ mờ khung Ghost Overlay"
                value={Math.round(ghostOpacity * 100)}
                min={10}
                max={90}
                unit="%"
                onValueChange={(v) => onChangeGhostOpacity(v / 100)}
              />
            </div>
          )}

          {catalog.error ? (
            <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-[var(--kb-danger)]/35 bg-[var(--kb-danger-soft)]/50 p-4 text-center">
              <KittyMascot expression="oops" size={56} animate={false} />
              <p className="mt-1.5 text-xs font-extrabold text-[var(--kb-ink-deep)]">
                {catalog.error}
              </p>
              <KittyButton
                variant="primary"
                size="sm"
                className="mt-2.5"
                leftIcon={<RetryActionIcon className="h-3.5 w-3.5" />}
                onClick={catalog.retry}
              >
                Thử tải lại
              </KittyButton>
            </div>
          ) : !catalog.loading && catalog.frames.length === 0 ? (
            <div className="flex flex-col items-center rounded-[var(--kb-radius-tile)] border border-dashed border-[var(--kb-ink-line-strong)] bg-[var(--kb-paper)] p-4 text-center">
              <KittyMascot expression="peek" size={56} animate={false} />
              <p className="mt-1.5 text-xs font-extrabold text-[var(--kb-ink-deep)]">
                Không tìm thấy khung phù hợp
              </p>
              <KittyButton
                variant="neutral"
                size="sm"
                className="mt-2.5"
                onClick={catalog.resetFilters}
              >
                Xóa bộ lọc
              </KittyButton>
            </div>
          ) : (
            <div className="kb-scroll-contain grid min-h-[220px] max-h-[340px] auto-rows-max grid-cols-2 content-start gap-2 overflow-y-auto pr-1">
              {catalog.loading && catalog.frames.length === 0
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="kb-skeleton aspect-[3/4] w-full shrink-0 rounded-[var(--kb-radius-tile)]"
                    />
                  ))
                : catalog.frames.map((frame) => {
                    const selected = activeFrame?.id === frame.id;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => onSelectFrame(frame)}
                        className={cn(
                          "flex shrink-0 cursor-pointer flex-col overflow-hidden rounded-[var(--kb-radius-tile)] border-2 bg-[var(--kb-surface-card)] p-1.5 text-left transition-all",
                          selected
                            ? "border-[var(--kb-strawberry)] shadow-[0_3px_0_var(--kb-strawberry)]"
                            : "border-[var(--kb-ink-line)] hover:border-[var(--kb-ink-line-strong)]",
                        )}
                      >
                        <div className="kb-checkerboard aspect-[3/4] w-full shrink-0 overflow-hidden rounded-[var(--kb-radius-sm)] p-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={frame.thumbnailUrl}
                            alt={frame.name}
                            width={120}
                            height={160}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <p className="mt-1 shrink-0 truncate text-[11px] font-black text-[var(--kb-ink-deep)]">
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
              loading={catalog.loadingMore}
              leftIcon={<LoadMoreFramesIcon className="h-3.5 w-3.5" />}
              onClick={catalog.loadMore}
            >
              Tải thêm ({catalog.frames.length}/{catalog.totalFrames})
            </KittyButton>
          )}
        </section>
      )}

      {/* Fill Light Warmth Control when enabled */}
      {fillLightEnabled && (
        <section className="rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-butter-soft)]/70 p-3">
          <KittySlider
            label="Tông màu đèn màn hình"
            value={fillLightWarmth}
            min={0}
            max={100}
            unit="%"
            tone="butter"
            onValueChange={onChangeFillWarmth}
          />
        </section>
      )}

      {/* Always-accessible Level-1 WebGL Beauty Controls */}
      <section className="space-y-3 rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BeautySparkleIcon className="h-4 w-4 text-[var(--kb-strawberry)]" />
            <p className="text-xs font-black text-[var(--kb-ink-deep)]">
              Làm đẹp {engineMode === "webgl" ? "60fps" : "2D"}
            </p>
          </div>
          <button
            type="button"
            onClick={onResetBeauty}
            className="cursor-pointer text-[11px] font-extrabold text-[var(--kb-ink-soft)] hover:text-[var(--kb-strawberry-deep)]"
          >
            Đặt lại
          </button>
        </div>

        <KittySlider
          label="Mịn da"
          value={beauty.smooth}
          min={0}
          max={100}
          unit="%"
          onValueChange={(v) => onChangeBeauty("smooth", v)}
        />
        <KittySlider
          label="Sáng da"
          value={beauty.brighten}
          min={0}
          max={100}
          unit="%"
          tone="butter"
          onValueChange={(v) => onChangeBeauty("brighten", v)}
        />
        <KittySlider
          label="Ửng hồng"
          value={beauty.rosy}
          min={0}
          max={100}
          unit="%"
          tone="peach"
          onValueChange={(v) => onChangeBeauty("rosy", v)}
        />
      </section>
    </aside>
  );
}
