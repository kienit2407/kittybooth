"use client";

import { useId, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ApplyAllSlotsIcon } from "@/components/icons/ApplyAllSlotsIcon";
import { RetryActionIcon } from "@/components/icons/RetryActionIcon";
import { KittyButton } from "@/components/ui/KittyButton";
import { KittySlider } from "@/components/ui/KittySlider";
import { cn } from "@/lib/utils";
import type {
  FaceEffectCategory,
  FaceEffectItem,
} from "../../core/face-ar-types";
import { FaceEffectPreviewIllustration } from "./FaceEffectPreviewIllustration";

interface FaceEffectPanelContentProps {
  effects: readonly FaceEffectItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  activeSlug: string | null;
  intensity: number;
  onSelectEffect: (slug: string | null, defaultIntensity?: number) => void;
  onChangeIntensity: (value: number) => void;
  onApplyAllSlots?: () => void;
  slotLabel?: string;
}

const CATEGORY_TABS: Array<{ id: "all" | FaceEffectCategory; label: string }> = [
  { id: "all", label: "Tất cả" },
  { id: "funny", label: "Hài hước" },
  { id: "cute", label: "Dễ thương" },
];

export function FaceEffectPanelContent({
  effects,
  loading,
  error,
  onRetry,
  activeSlug,
  intensity,
  onSelectEffect,
  onChangeIntensity,
  onApplyAllSlots,
  slotLabel,
}: FaceEffectPanelContentProps) {
  const [category, setCategory] = useState<"all" | FaceEffectCategory>("all");
  const tabGroupId = useId();
  const reduced = useReducedMotion();

  const filtered =
    category === "all"
      ? effects
      : effects.filter((item) => item.category === category);

  const activeItem = effects.find((item) => item.slug === activeSlug) ?? null;

  return (
    <div className="space-y-3.5">
      {slotLabel && (
        <div className="flex items-center justify-between gap-2 rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-3 py-2">
          <span className="truncate text-xs font-extrabold text-[var(--kb-ink-deep)]">
            Đang chỉnh: <span className="text-[var(--kb-strawberry-deep)]">{slotLabel}</span>
          </span>
          {onApplyAllSlots && (
            <button
              type="button"
              onClick={onApplyAllSlots}
              className="inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[var(--kb-radius-pill)] border border-[var(--kb-strawberry)] bg-[var(--kb-strawberry-soft)]/70 px-2.5 text-[11px] font-black text-[var(--kb-strawberry-deep)] transition-colors hover:bg-[var(--kb-strawberry-soft)]"
            >
              <ApplyAllSlotsIcon className="size-3.5" />
              <span>Áp cho tất cả ô</span>
            </button>
          )}
        </div>
      )}

      <div className="flex items-center gap-2">
        <LayoutGroup id={tabGroupId}>
          <div
            role="tablist"
            aria-label="Nhóm hiệu ứng khuôn mặt"
            className="grid min-w-0 flex-1 grid-cols-3 gap-0.5 rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-1"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(tab.id)}
                  className={cn(
                    "relative flex min-h-8 cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--kb-radius-pill)] px-2 text-xs font-extrabold transition-colors",
                    active
                      ? "text-[var(--kb-strawberry-fg)]"
                      : "text-[var(--kb-ink-soft)] hover:text-[var(--kb-ink-deep)]",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${tabGroupId}-pill`}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: "spring", bounce: 0.2, duration: 0.36 }
                      }
                      className="absolute inset-0 rounded-[var(--kb-radius-pill)] bg-[var(--kb-strawberry)] shadow-xs"
                    />
                  )}
                  <span className="relative z-[1]">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {activeSlug && (
          <button
            type="button"
            onClick={() => onSelectEffect(null)}
            className="min-h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-[var(--kb-radius-pill)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] px-2.5 text-[11px] font-extrabold text-[var(--kb-ink-soft)] transition-colors hover:text-[var(--kb-ink-deep)]"
          >
            Tắt
          </button>
        )}
      </div>

      {activeItem && (
        <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-3">
          <KittySlider
            label={`Mức độ · ${activeItem.name}`}
            min={0}
            max={100}
            step={2}
            value={intensity}
            tone="strawberry"
            onValueChange={onChangeIntensity}
          />
        </div>
      )}

      {error ? (
        <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-danger-edge)] bg-[var(--kb-paper)] p-4 text-center">
          <p className="text-xs font-black text-[var(--kb-ink-deep)]">
            Không thể tải danh sách hiệu ứng
          </p>
          <p className="mt-1 text-[11px] font-semibold text-[var(--kb-ink-soft)]">
            {error}
          </p>
          <div className="mt-3 flex justify-center">
            <KittyButton
              variant="neutral"
              size="sm"
              leftIcon={<RetryActionIcon className="size-3.5" />}
              onClick={onRetry}
            >
              Thử lại
            </KittyButton>
          </div>
        </div>
      ) : loading && effects.length === 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[96px] animate-pulse rounded-[var(--kb-radius-tile)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[var(--kb-radius-control)] border border-[var(--kb-ink-line)] bg-[var(--kb-paper)] p-4 text-center">
          <p className="text-xs font-extrabold text-[var(--kb-ink-soft)]">
            Chưa có hiệu ứng nào trong nhóm này.
          </p>
        </div>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={category}
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-3 gap-2"
          >
            <button
              type="button"
              aria-pressed={activeSlug === null}
              onClick={() => onSelectEffect(null)}
              className={cn(
                "flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--kb-radius-tile)] border px-2 py-2 text-center transition-all active:scale-96",
                activeSlug === null
                  ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry-soft)]/70 text-[var(--kb-strawberry-deep)] shadow-xs"
                  : "border-[var(--kb-ink-line)] bg-[var(--kb-paper)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper-grid)]",
              )}
            >
              <FaceEffectPreviewIllustration slug={null} className="size-12" />
              <span className="w-full truncate text-[11px] leading-tight font-extrabold">
                Không dùng
              </span>
            </button>

            {filtered.map((fx) => {
              const active = activeSlug === fx.slug;
              return (
                <button
                  key={fx.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onSelectEffect(
                      active ? null : fx.slug,
                      fx.defaultIntensity,
                    )
                  }
                  className={cn(
                    "flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--kb-radius-tile)] border px-2 py-2 text-center transition-all active:scale-96",
                    active
                      ? "border-[var(--kb-strawberry-deep)] bg-[var(--kb-strawberry-soft)]/80 text-[var(--kb-ink-deep)] shadow-[0_2px_0_var(--kb-strawberry)]"
                      : "border-[var(--kb-ink-line)] bg-[var(--kb-surface-card)] text-[var(--kb-ink-deep)] hover:bg-[var(--kb-paper)]",
                  )}
                >
                  <FaceEffectPreviewIllustration
                    slug={fx.slug}
                    params={fx.shaderParams}
                    className="size-12"
                  />
                  <span className="line-clamp-2 text-[11px] leading-tight font-extrabold">
                    {fx.name}
                  </span>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
