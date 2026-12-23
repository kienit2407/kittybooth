"use client";

import { QuickShareIcon } from "@/components/icons/QuickShareIcon";
import { StoryExportIcon } from "@/components/icons/StoryExportIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { cn } from "@/lib/utils";
import {
  STORY_PASTEL_PRESETS,
  type StoryBackgroundMode,
} from "../../core/story-renderer";

interface StoryExportPanelProps {
  mode: StoryBackgroundMode;
  pastelColor: string;
  previewUrl: string | null;
  generating: boolean;
  sharing: boolean;
  onChangeMode: (mode: StoryBackgroundMode) => void;
  onChangePastelColor: (color: string) => void;
  onDownloadStory: () => void;
  onShareStory: () => void;
  /** Desktop: preview lives in the left column; this panel only shows options + actions. */
  hidePreview?: boolean;
  onBack?: () => void;
}

export function StoryExportPanel({
  mode,
  pastelColor,
  previewUrl,
  generating,
  sharing,
  onChangeMode,
  onChangePastelColor,
  onDownloadStory,
  onShareStory,
  hidePreview = false,
  onBack,
}: StoryExportPanelProps) {
  return (
    <div className="space-y-3 rounded-[var(--kb-radius-card)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Story 9:16
          </p>
          <p className="text-[11px] font-bold text-[var(--kb-ink-soft)]">
            1080 × 1920 px
          </p>
        </div>

        <div className="flex rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] p-0.5">
          {(
            [
              { id: "pastel", label: "Nền màu" },
              { id: "blur", label: "Nền mờ" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeMode(opt.id)}
              className={cn(
                "min-h-11 cursor-pointer rounded-[var(--kb-radius-sm)] px-3 text-xs font-extrabold transition-colors",
                mode === opt.id
                  ? "bg-[var(--kb-strawberry)] text-[var(--kb-strawberry-fg)]"
                  : "text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {mode === "pastel" && (
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {STORY_PASTEL_PRESETS.map((preset) => {
            const active = pastelColor === preset.color;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                aria-label={`Chọn nền ${preset.label}`}
                onClick={() => onChangePastelColor(preset.color)}
                className={cn(
                  "flex min-h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 transition-colors",
                  active
                    ? "border-[var(--kb-strawberry)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-strawberry)]"
                    : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)]/75 text-[var(--kb-ink-soft)]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-8 rounded-full border border-[var(--kb-ink-line-strong)]"
                  style={{ backgroundColor: preset.color }}
                />
              </button>
            );
          })}
        </div>
      )}

      <div className={cn("flex gap-3", hidePreview ? "flex-col" : "items-center")}>
        {!hidePreview && (
          <div className="relative aspect-[9/16] w-[min(40%,112px)] shrink-0 overflow-hidden rounded-[var(--kb-radius-tile)] border-2 border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] shadow-[var(--kb-shadow-soft)]">
            {generating || !previewUrl ? (
              <div className="kb-skeleton h-full w-full" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Xem trước ảnh Story 9:16"
                className="h-full w-full object-contain"
              />
            )}
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <KittyButton
            className="min-h-11 px-1"
            variant="primary"
            size="sm"
            disabled={generating || !previewUrl}
            leftIcon={<StoryExportIcon className="h-4 w-4" />}
            onClick={onDownloadStory}
          >
            {hidePreview ? "Tải Story 9:16" : "Tải Story"}
          </KittyButton>
          <KittyButton
            className="min-h-11 px-1"
            variant="neutral"
            size="sm"
            disabled={generating || !previewUrl || sharing}
            leftIcon={<QuickShareIcon className="h-4 w-4" />}
            onClick={onShareStory}
          >
            Chia sẻ Story
          </KittyButton>
          {hidePreview && onBack && (
            <KittyButton className="min-h-11 px-1" variant="neutral" size="sm" onClick={onBack}>
              Quay lại ảnh gốc
            </KittyButton>
          )}
        </div>
      </div>
    </div>
  );
}
